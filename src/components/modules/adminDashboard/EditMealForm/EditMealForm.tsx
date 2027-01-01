"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "@tanstack/react-form";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2, Save, Plus, X, Sparkles, Info } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";

import { imageUploadToCloudinary } from "@/lib/image-upload";
import { getAllCategory } from "@/actions/category.action";
import { getAllCuisine } from "@/actions/cuisine.action";
import { getAllDietary } from "@/actions/dietary.action";
import { getMealById, updateMealById } from "@/actions/meal.action";

import {
  Editor,
  EditorProvider,
  Toolbar,
  BtnBold,
  BtnItalic,
  BtnUnderline,
  BtnStrikeThrough,
  BtnNumberedList,
  BtnBulletList,
  BtnLink,
  BtnClearFormatting,
  BtnUndo,
  BtnRedo,
  Separator as ToolbarSeparator,
} from "react-simple-wysiwyg";
import DOMPurify from "dompurify";

// ---------- helpers ----------
const stripHtml = (html: string) => html.replace(/<[^>]*>/g, "").trim();

const toLocalDateTimeString = (
  date: Date | string | null | undefined,
): string => {
  if (!date) return "";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

// ---------- schema ----------
const mealFormSchema = z
  .object({
    title: z.string().min(3, "Title must be at least 3 characters").max(250),
    description: z.string().refine((val) => stripHtml(val).length >= 10, {
      message: "Description must be at least 10 characters of visible text",
    }),
    category_id: z.string().min(1, "Please select a category"),
    cuisine_id: z.string().min(1, "Please select cuisine"),
    dietery_id: z.string().min(1, "Please select dietary"), // 🔧
    price: z
      .string()
      .refine((v) => v !== "" && Number(v) >= 1, "Price must be at least 1"),
    discount_price: z.string(),
    discount_start: z.string(), // 🆕
    discount_end: z.string(), // 🆕
    stock: z
      .string()
      .refine((v) => v !== "" && Number(v) >= 0, "Stock is required"),
    sku: z.string(),
    delivery_fee: z.string(),
    delivery_time: z.string(),
    tags: z.string(),
    is_available: z.boolean(),
    is_featured: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.discount_price && data.discount_price.trim() !== "") {
      const dp = Number(data.discount_price);
      const p = Number(data.price);
      if (!isNaN(dp) && !isNaN(p) && dp >= p) {
        ctx.addIssue({
          code: "custom",
          message: "Discount price must be less than regular price",
          path: ["discount_price"],
        });
      }
      if (!data.discount_start) {
        ctx.addIssue({
          code: "custom",
          message: "Discount start is required when discount price is set",
          path: ["discount_start"],
        });
      }
      if (!data.discount_end) {
        ctx.addIssue({
          code: "custom",
          message: "Discount end is required when discount price is set",
          path: ["discount_end"],
        });
      }
      if (data.discount_start && data.discount_end) {
        if (new Date(data.discount_end) <= new Date(data.discount_start)) {
          ctx.addIssue({
            code: "custom",
            message: "End date must be after start date",
            path: ["discount_end"],
          });
        }
      }
    }
  });

type MealFormValues = z.infer<typeof mealFormSchema>;

const MAX_CAROUSEL = 5;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const Section = ({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) => (
  <div className="space-y-4">
    <div>
      <h3 className="text-base font-semibold">{title}</h3>
      {description && (
        <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
      )}
    </div>
    <FieldGroup>{children}</FieldGroup>
  </div>
);

const HeadingButton = ({
  level,
  children,
}: {
  level: 1 | 2 | 3;
  children: React.ReactNode;
}) => (
  <button
    type="button"
    title={`Heading ${level}`}
    className="rsw-btn font-bold"
    onMouseDown={(e) => {
      e.preventDefault();
      document.execCommand("formatBlock", false, `<h${level}>`);
    }}
  >
    {children}
  </button>
);

// ---------- outer wrapper ----------
const EditMealForm = ({ mealId }: { mealId: string }) => {
  const { data: meal, isLoading } = useQuery({
    queryKey: ["meal", mealId],
    queryFn: () => getMealById(mealId),
  });

  if (isLoading) {
    return (
      <Card className="w-full">
        <CardContent className="flex items-center justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  if (!meal) {
    return (
      <Card className="w-full">
        <CardContent className="flex items-center justify-center py-16 text-muted-foreground">
          Meal not found
        </CardContent>
      </Card>
    );
  }

  return <EditMealFormInner meal={meal} />;
};

export default EditMealForm;

// ---------- inner form ----------
type MealImage = { id: string; image_url: string };

const EditMealFormInner = ({ meal }: { meal: any }) => {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [newThumbnail, setNewThumbnail] = useState<File | null>(null);
  const [existingImages, setExistingImages] = useState<MealImage[]>(
    (meal.images ?? []).map((img: any) => ({
      id: img.id,
      image_url: img.image_url,
    })),
  );
  const [newCarouselFiles, setNewCarouselFiles] = useState<File[]>([]);

  const { data: categoryData } = useQuery({
    queryKey: ["categories", "meal-form"],
    queryFn: () => getAllCategory("?limit=100"),
  });
  const { data: cuisineData } = useQuery({
    queryKey: ["cuisines", "meal-form"],
    queryFn: () => getAllCuisine("?limit=100"),
  });
  const { data: dietaryData } = useQuery({
    queryKey: ["dieteries", "meal-form"],
    queryFn: () => getAllDietary("?limit=100"),
  });

  const categories = categoryData?.data ?? [];
  const cuisines = cuisineData?.data ?? [];
  const dieteries = dietaryData?.data ?? [];

  // ---------- update mutation ----------
  const updateMealMutation = useMutation({
    mutationFn: async ({
      value,
      newThumbnailFile,
      existingImagesKept,
      newFiles,
    }: {
      value: MealFormValues;
      newThumbnailFile: File | null;
      existingImagesKept: MealImage[];
      newFiles: File[];
    }) => {
      const finalThumbnailUrl = newThumbnailFile
        ? await imageUploadToCloudinary(newThumbnailFile)
        : meal.image_url;

      const uploadedNewImages = await Promise.all(
        newFiles.map(async (file) => ({
          image_url: await imageUploadToCloudinary(file),
        })),
      );

      const images = [
        ...existingImagesKept.map((img) => ({
          id: img.id,
          image_url: img.image_url,
        })),
        ...uploadedNewImages,
      ];

      const cleanDescription = DOMPurify.sanitize(value.description, {
        ALLOWED_TAGS: [
          "p",
          "br",
          "strong",
          "b",
          "em",
          "i",
          "u",
          "s",
          "strike",
          "ul",
          "ol",
          "li",
          "a",
          "h1",
          "h2",
          "h3",
          "h4",
          "h5",
          "h6",
          "blockquote",
          "span",
          "div",
        ],
        ALLOWED_ATTR: ["href", "target", "rel", "class", "style"],
      });

      const hasDiscount =
        value.discount_price && value.discount_price.trim() !== "";

      const payload = {
        title: value.title,
        description: cleanDescription,
        category_id: value.category_id,
        cuisine_id: value.cuisine_id,
        dietery_id: value.dietery_id,
        price: Number(value.price),
        discount_price: hasDiscount ? Number(value.discount_price) : null,
        discount_start:
          hasDiscount && value.discount_start
            ? new Date(value.discount_start).toISOString()
            : null, // 🆕
        discount_end:
          hasDiscount && value.discount_end
            ? new Date(value.discount_end).toISOString()
            : null, // 🆕
        stock: Number(value.stock),
        sku: value.sku || undefined,
        delivery_fee: value.delivery_fee ? Number(value.delivery_fee) : 0,
        delivery_time: value.delivery_time || undefined,
        is_available: value.is_available,
        is_featured: value.is_featured,
        tags: value.tags
          ? value.tags
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean)
          : [],
        image_url: finalThumbnailUrl,
        images,
      };

      return await updateMealById(meal.id, payload);
    },
    onMutate: () => {
      const toastId = toast.loading("Updating meal...");
      return { toastId };
    },
    onSuccess: (result, _vars, ctx) => {
      const updated = result;
      if (updated?.id) {
        toast.success("Meal updated successfully", { id: ctx?.toastId });
        queryClient.invalidateQueries({ queryKey: ["user-meals"] });
        queryClient.invalidateQueries({ queryKey: ["meal", meal.id] });
      } else {
        toast.error("Failed to update meal", { id: ctx?.toastId });
      }
    },
    onError: (error: any, _vars, ctx) => {
      toast.error(error?.message || "Failed to update meal", {
        id: ctx?.toastId,
      });
    },
  });

  // ---------- form ----------
  const form = useForm({
    defaultValues: {
      title: meal.title ?? "",
      description: meal.description ?? "",
      category_id: meal.category_id ?? "",
      cuisine_id: meal.cuisine_id ?? "",
      dietery_id: meal.dietery_id ?? "", // 🔧
      price: String(meal.price ?? ""),
      discount_price:
        meal.discount_price != null ? String(meal.discount_price) : "",
      discount_start: toLocalDateTimeString(meal.discount_start), // 🆕
      discount_end: toLocalDateTimeString(meal.discount_end), // 🆕
      stock: String(meal.stock ?? ""),
      sku: meal.sku ?? "",
      delivery_fee: meal.delivery_fee != null ? String(meal.delivery_fee) : "",
      delivery_time: meal.delivery_time ?? "",
      tags: Array.isArray(meal.tags) ? meal.tags.join(", ") : "",
      is_available: !!meal.is_available,
      is_featured: !!meal.is_featured,
    } as MealFormValues,
    validators: { onSubmit: mealFormSchema },
    onSubmit: async ({ value }) => {
      try {
        await updateMealMutation.mutateAsync({
          value,
          newThumbnailFile: newThumbnail,
          existingImagesKept: existingImages,
          newFiles: newCarouselFiles,
        });
      } catch {
        // handled in onError
      }
    },
  });

  const discountPriceValue = form.baseStore.state.values.discount_price;
  const hasDiscount = !!discountPriceValue && discountPriceValue.trim() !== "";

  // ---------- handlers ----------
  const handleThumbnailChange = (file: File | null) => {
    if (!file) return setNewThumbnail(null);
    if (!file.type.startsWith("image/"))
      return toast.error("Please select an image file");
    if (file.size > MAX_FILE_SIZE)
      return toast.error(`"${file.name}" exceeds 5MB limit`);
    setNewThumbnail(file);
  };

  const handleAddNewCarouselFiles = (files: FileList | null) => {
    if (!files) return;
    const incoming = Array.from(files);
    const tooBig = incoming.find((f) => f.size > MAX_FILE_SIZE);
    if (tooBig) return toast.error(`"${tooBig.name}" exceeds 5MB limit`);
    const totalAllowed = MAX_CAROUSEL - existingImages.length;
    setNewCarouselFiles(
      [...newCarouselFiles, ...incoming].slice(0, totalAllowed),
    );
  };

  const removeNewCarouselFile = (idx: number) =>
    setNewCarouselFiles(newCarouselFiles.filter((_, i) => i !== idx));

  const removeExistingImage = (id: string) =>
    setExistingImages(existingImages.filter((img) => img.id !== id));

  const totalImageCount = existingImages.length + newCarouselFiles.length;
  const canAddMore = totalImageCount < MAX_CAROUSEL;

  const thumbnailPreview = useMemo(() => {
    if (newThumbnail) return URL.createObjectURL(newThumbnail);
    return meal.image_url;
  }, [newThumbnail, meal.image_url]);

  const newCarouselPreviews = useMemo(
    () => newCarouselFiles.map((f) => URL.createObjectURL(f)),
    [newCarouselFiles],
  );

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-2xl">Edit Meal</CardTitle>
        <CardDescription>Update details of "{meal.title}"</CardDescription>
      </CardHeader>

      <CardContent>
        <form
          id="meal-form"
          onSubmit={(e) => {
            e.preventDefault();
            form.handleSubmit();
          }}
          className="space-y-8"
        >
          {/* ============ 1. BASIC INFO ============ */}
          <Section title="Basic Information">
            <div className="rounded-md border bg-muted/40 p-3 flex items-start gap-2">
              <Info className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
              <div className="text-sm">
                <span className="text-muted-foreground">Slug: </span>
                <span className="font-mono font-medium">{meal.slug}</span>
                <p className="text-xs text-muted-foreground mt-1">
                  Slug cannot be changed after creation (affects SEO URLs)
                </p>
              </div>
            </div>

            <form.Field name="title">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Title *</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                    />
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            </form.Field>

            <form.Field name="description">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Description *</FieldLabel>
                    <div
                      className={`
                        rounded-md border
                        [&_.rsw-toolbar]:border-b [&_.rsw-toolbar]:bg-muted/40
                        [&_.rsw-toolbar]:px-2 [&_.rsw-toolbar]:py-1
                        [&_.rsw-toolbar]:flex-wrap [&_.rsw-toolbar]:gap-1
                        [&_.rsw-ce]:rounded-b-md
                        [&_.rsw-ce]:min-h-80 [&_.rsw-ce]:max-h-150
                        [&_.rsw-ce]:overflow-y-auto [&_.rsw-ce]:p-3 [&_.rsw-ce]:text-sm
                        [&_.rsw-ce_h1]:text-2xl [&_.rsw-ce_h1]:font-bold [&_.rsw-ce_h1]:my-3
                        [&_.rsw-ce_h2]:text-xl [&_.rsw-ce_h2]:font-bold [&_.rsw-ce_h2]:my-3
                        [&_.rsw-ce_h3]:text-lg [&_.rsw-ce_h3]:font-semibold [&_.rsw-ce_h3]:my-2
                        [&_.rsw-ce_ul]:list-disc [&_.rsw-ce_ul]:pl-6 [&_.rsw-ce_ul]:my-2
                        [&_.rsw-ce_ol]:list-decimal [&_.rsw-ce_ol]:pl-6 [&_.rsw-ce_ol]:my-2
                        [&_.rsw-ce_a]:text-primary [&_.rsw-ce_a]:underline
                        ${isInvalid ? "border-destructive" : "border-input"}
                      `}
                    >
                      <EditorProvider>
                        <Editor
                          value={field.state.value}
                          onChange={(e) => field.handleChange(e.target.value)}
                          onBlur={field.handleBlur}
                        >
                          <Toolbar>
                            <BtnUndo />
                            <BtnRedo />
                            <ToolbarSeparator />
                            <BtnBold />
                            <BtnItalic />
                            <BtnUnderline />
                            <BtnStrikeThrough />
                            <ToolbarSeparator />
                            <BtnNumberedList />
                            <BtnBulletList />
                            <ToolbarSeparator />
                            <BtnLink />
                            <BtnClearFormatting />
                            <ToolbarSeparator />
                            <HeadingButton level={1}>H1</HeadingButton>
                            <HeadingButton level={2}>H2</HeadingButton>
                            <HeadingButton level={3}>H3</HeadingButton>
                          </Toolbar>
                        </Editor>
                      </EditorProvider>
                    </div>
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            </form.Field>
          </Section>

          <Separator />

          {/* ============ 2. CLASSIFICATION ============ */}
          <Section
            title="Classification"
            description="Help customers find this meal"
          >
            <form.Field name="category_id">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Category *</FieldLabel>
                    <Select
                      value={field.state.value}
                      onValueChange={field.handleChange}
                    >
                      <SelectTrigger id={field.name}>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((c: any) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            </form.Field>

            <form.Field name="cuisine_id">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Cuisine *</FieldLabel>
                    <Select
                      value={field.state.value}
                      onValueChange={field.handleChange}
                    >
                      <SelectTrigger id={field.name}>
                        <SelectValue placeholder="Select cuisine" />
                      </SelectTrigger>
                      <SelectContent>
                        {cuisines.map((c: any) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            </form.Field>

            <form.Field name="dietery_id">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Dietary *</FieldLabel>
                    <Select
                      value={field.state.value}
                      onValueChange={field.handleChange}
                    >
                      <SelectTrigger id={field.name}>
                        <SelectValue placeholder="Select dietary" />
                      </SelectTrigger>
                      <SelectContent>
                        {dieteries.map((d: any) => (
                          <SelectItem key={d.id} value={d.id}>
                            {d.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            </form.Field>
          </Section>

          <Separator />

          {/* ============ 3. PRICING & STOCK ============ */}
          <Section title="Pricing & Stock">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <form.Field name="price">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Price (৳) *</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        type="number"
                        min={1}
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                      />
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  );
                }}
              </form.Field>

              <form.Field name="discount_price">
                {(field) => (
                  <Field>
                    <FieldLabel htmlFor={field.name}>
                      Discount Price (৳)
                    </FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="number"
                      min={0}
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                      placeholder="Leave empty to remove discount"
                    />
                  </Field>
                )}
              </form.Field>

              {/* 🆕 Flash-sale dates */}
              {hasDiscount && (
                <>
                  <form.Field name="discount_start">
                    {(field) => {
                      const isInvalid =
                        field.state.meta.isTouched && !field.state.meta.isValid;
                      return (
                        <Field data-invalid={isInvalid}>
                          <FieldLabel htmlFor={field.name}>
                            Discount Start *
                          </FieldLabel>
                          <Input
                            id={field.name}
                            name={field.name}
                            type="datetime-local"
                            value={field.state.value}
                            onChange={(e) => field.handleChange(e.target.value)}
                            onBlur={field.handleBlur}
                          />
                          {isInvalid && (
                            <FieldError errors={field.state.meta.errors} />
                          )}
                        </Field>
                      );
                    }}
                  </form.Field>

                  <form.Field name="discount_end">
                    {(field) => {
                      const isInvalid =
                        field.state.meta.isTouched && !field.state.meta.isValid;
                      return (
                        <Field data-invalid={isInvalid}>
                          <FieldLabel htmlFor={field.name}>
                            Discount End *
                          </FieldLabel>
                          <Input
                            id={field.name}
                            name={field.name}
                            type="datetime-local"
                            value={field.state.value}
                            onChange={(e) => field.handleChange(e.target.value)}
                            onBlur={field.handleBlur}
                          />
                          {isInvalid && (
                            <FieldError errors={field.state.meta.errors} />
                          )}
                        </Field>
                      );
                    }}
                  </form.Field>
                </>
              )}

              <form.Field name="stock">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Stock *</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        type="number"
                        min={0}
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                      />
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  );
                }}
              </form.Field>

              <form.Field name="sku">
                {(field) => (
                  <Field>
                    <FieldLabel htmlFor={field.name}>SKU</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                    />
                  </Field>
                )}
              </form.Field>
            </div>
          </Section>

          <Separator />

          {/* ============ 4. DELIVERY & TAGS ============ */}
          <Section title="Delivery & Tags">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <form.Field name="delivery_fee">
                {(field) => (
                  <Field>
                    <FieldLabel htmlFor={field.name}>
                      Delivery Fee (৳)
                    </FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="number"
                      min={0}
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                    />
                  </Field>
                )}
              </form.Field>

              <form.Field name="delivery_time">
                {(field) => (
                  <Field>
                    <FieldLabel htmlFor={field.name}>Delivery Time</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                      placeholder="e.g. 30-45 mins"
                    />
                  </Field>
                )}
              </form.Field>

              <div className="sm:col-span-2">
                <form.Field name="tags">
                  {(field) => (
                    <Field>
                      <FieldLabel htmlFor={field.name}>Tags</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                        placeholder="e.g. spicy, popular, best-seller"
                      />
                    </Field>
                  )}
                </form.Field>
              </div>
            </div>
          </Section>

          <Separator />

          {/* ============ 5. MEDIA ============ */}
          <Section
            title="Media"
            description="Replace thumbnail and manage carousel images"
          >
            <div>
              <FieldLabel>Thumbnail Image *</FieldLabel>
              <p className="text-xs text-muted-foreground mb-2">
                {newThumbnail
                  ? "New thumbnail selected — will replace existing on save"
                  : "Current thumbnail — click + to replace"}
              </p>
              <div className="flex flex-wrap gap-3">
                {thumbnailPreview ? (
                  <div className="relative group">
                    <img
                      src={thumbnailPreview}
                      alt="Thumbnail"
                      className="h-24 w-24 rounded-md border object-cover"
                    />
                    {newThumbnail ? (
                      <button
                        type="button"
                        onClick={() => setNewThumbnail(null)}
                        className="absolute -top-2 -right-2 rounded-full bg-destructive p-0.5 text-white shadow opacity-0 transition-opacity group-hover:opacity-100"
                        aria-label="Cancel replacement"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    ) : (
                      <label className="absolute -top-2 -right-2 cursor-pointer rounded-full bg-primary p-1 text-white shadow hover:bg-primary/90">
                        <Plus className="h-3 w-3" />
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            handleThumbnailChange(e.target.files?.[0] || null);
                            e.target.value = "";
                          }}
                        />
                      </label>
                    )}
                  </div>
                ) : (
                  <label className="flex h-24 w-24 cursor-pointer items-center justify-center rounded-md border-2 border-dashed border-muted-foreground/30 hover:border-primary">
                    <Plus className="h-6 w-6 text-muted-foreground" />
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        handleThumbnailChange(e.target.files?.[0] || null);
                        e.target.value = "";
                      }}
                    />
                  </label>
                )}
              </div>
            </div>

            <div>
              <FieldLabel>Additional Images</FieldLabel>
              <p className="text-xs text-muted-foreground mb-2">
                {totalImageCount} / {MAX_CAROUSEL} images
              </p>
              <div className="flex flex-wrap gap-3">
                {existingImages.map((img) => (
                  <div key={img.id} className="relative group">
                    <img
                      src={img.image_url}
                      alt="Existing"
                      className="h-20 w-20 rounded-md border object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeExistingImage(img.id)}
                      className="absolute -top-2 -right-2 rounded-full bg-destructive p-0.5 text-white shadow opacity-0 transition-opacity group-hover:opacity-100"
                      aria-label="Remove image"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}

                {newCarouselFiles.map((file, idx) => (
                  <div key={`new-${idx}`} className="relative group">
                    <img
                      src={newCarouselPreviews[idx]}
                      alt={file.name}
                      className="h-20 w-20 rounded-md border object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeNewCarouselFile(idx)}
                      className="absolute -top-2 -right-2 rounded-full bg-destructive p-0.5 text-white shadow opacity-0 transition-opacity group-hover:opacity-100"
                      aria-label={`Remove ${file.name}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}

                {canAddMore && (
                  <label className="flex h-20 w-20 cursor-pointer items-center justify-center rounded-md border-2 border-dashed border-muted-foreground/30 hover:border-primary">
                    <Plus className="h-5 w-5 text-muted-foreground" />
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        handleAddNewCarouselFiles(e.target.files);
                        e.target.value = "";
                      }}
                    />
                  </label>
                )}
              </div>
            </div>
          </Section>

          <Separator />

          {/* ============ 6. SETTINGS ============ */}
          <Section title="Settings">
            <form.Field name="is_available">
              {(field) => (
                <div className="flex items-center justify-between rounded-md border p-3">
                  <div>
                    <FieldLabel>Available for Order</FieldLabel>
                    <p className="text-xs text-muted-foreground">
                      Customers can order this meal
                    </p>
                  </div>
                  <Switch
                    checked={field.state.value}
                    onCheckedChange={field.handleChange}
                  />
                </div>
              )}
            </form.Field>

            <form.Field name="is_featured">
              {(field) => (
                <div className="flex items-center justify-between rounded-md border p-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <FieldLabel>Featured</FieldLabel>
                      <p className="text-xs text-muted-foreground">
                        Highlight this meal in listings
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={field.state.value}
                    onCheckedChange={field.handleChange}
                  />
                </div>
              )}
            </form.Field>
          </Section>
        </form>
      </CardContent>

      <CardFooter className="flex justify-end gap-2 border-t pt-6">
        <form.Subscribe
          selector={(s) => [s.canSubmit, s.isSubmitting]}
          children={([canSubmit, isSubmitting]) => {
            const isUpdating = isSubmitting || updateMealMutation.isPending;
            return (
              <>
                <Button
                  type="button"
                  variant="outline"
                  disabled={isUpdating}
                  onClick={() => router.push("/admin-dashboard/meals")}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  form="meal-form"
                  disabled={!canSubmit || isUpdating}
                >
                  {isUpdating ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Update Meal
                    </>
                  )}
                </Button>
              </>
            );
          }}
        />
      </CardFooter>
    </Card>
  );
};
