"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "@tanstack/react-form";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2, Save, Plus, X, Sparkles } from "lucide-react";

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
import { createMeal } from "@/actions/meal.action";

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
const slugify = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");

const stripHtml = (html: string) => html.replace(/<[^>]*>/g, "").trim();

// ---------- zod schema (with cross-field validation) ----------
const mealFormSchema = z
  .object({
    title: z.string().min(3, "Title must be at least 3 characters").max(250),
    slug: z.string().min(3, "Slug must be at least 3 characters"),
    description: z.string().refine((val) => stripHtml(val).length >= 10, {
      message: "Description must be at least 10 characters of visible text",
    }),
    category_id: z.string().min(1, "Please select a category"),
    cuisine_id: z.string().min(1, "Please select cuisine"),
    dietery_id: z.string().min(1, "Please select dietary"), // 🔧 was dietary_id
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

// ---------- helpers ----------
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

// ============================================================
// COMPONENT
// ============================================================
const CreateMealForm = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [carouselFiles, setCarouselFiles] = useState<File[]>([]);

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

  // memoized object URLs — avoid creating new blob URLs every render
  const thumbnailPreview = useMemo(
    () => (thumbnailFile ? URL.createObjectURL(thumbnailFile) : null),
    [thumbnailFile],
  );
  const carouselPreviews = useMemo(
    () => carouselFiles.map((f) => URL.createObjectURL(f)),
    [carouselFiles],
  );

  // ---------- mutation ----------
  const createMealMutation = useMutation({
    mutationFn: async ({
      value,
      thumbnail,
      carousel,
    }: {
      value: MealFormValues;
      thumbnail: File;
      carousel: File[];
    }) => {
      const imageUrl = await imageUploadToCloudinary(thumbnail);

      const images = await Promise.all(
        carousel.map(async (file) => ({
          image_url: await imageUploadToCloudinary(file),
        })),
      );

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
        slug: value.slug,
        description: cleanDescription,
        category_id: value.category_id,
        cuisine_id: value.cuisine_id,
        dietery_id: value.dietery_id, // 🔧 match DB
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
        image_url: imageUrl,
        images,
      };

      return await createMeal(payload);
    },
    onMutate: () => {
      const toastId = toast.loading("Creating meal...");
      return { toastId };
    },
    onSuccess: (result, _vars, ctx) => {
      const created = result;
      if (created?.id) {
        toast.success("Meal created successfully", { id: ctx?.toastId });
        queryClient.invalidateQueries({ queryKey: ["user-meals"] });
      } else {
        toast.error("Failed to create meal", { id: ctx?.toastId });
      }
    },
    onError: (error: any, _vars, ctx) => {
      toast.error(error?.message || "Failed to create meal", {
        id: ctx?.toastId,
      });
    },
  });

  const form = useForm({
    defaultValues: {
      title: "",
      slug: "",
      description: "",
      category_id: "",
      cuisine_id: "",
      dietery_id: "", // 🔧
      price: "",
      discount_price: "",
      discount_start: "", // 🆕
      discount_end: "", // 🆕
      stock: "",
      sku: "",
      delivery_fee: "",
      delivery_time: "",
      tags: "",
      is_available: true,
      is_featured: false,
    } as MealFormValues,
    validators: { onSubmit: mealFormSchema },
    onSubmit: async ({ value }) => {
      if (!thumbnailFile) {
        toast.error("Please upload a thumbnail image");
        return;
      }
      try {
        await createMealMutation.mutateAsync({
          value,
          thumbnail: thumbnailFile,
          carousel: carouselFiles,
        });
      } catch {
        // handled in onError
      }
    },
  });

  // watch discount_price → conditionally render date fields
  const hasDiscount = !!form.state.values.discount_price?.trim();

  // ---------- thumbnail handlers ----------
  const handleThumbnailChange = (file: File | null) => {
    if (!file) return setThumbnailFile(null);
    if (!file.type.startsWith("image/"))
      return toast.error("Please select an image file");
    if (file.size > MAX_FILE_SIZE)
      return toast.error(`"${file.name}" exceeds 5MB limit`);
    setThumbnailFile(file);
  };
  const removeThumbnail = () => setThumbnailFile(null);

  // ---------- carousel handlers ----------
  const handleAddCarouselFiles = (files: FileList | null) => {
    if (!files) return;
    const incoming = Array.from(files);
    const tooBig = incoming.find((f) => f.size > MAX_FILE_SIZE);
    if (tooBig) return toast.error(`"${tooBig.name}" exceeds 5MB limit`);
    setCarouselFiles([...carouselFiles, ...incoming].slice(0, MAX_CAROUSEL));
  };
  const removeCarouselFile = (idx: number) =>
    setCarouselFiles(carouselFiles.filter((_, i) => i !== idx));

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-2xl">Create New Meal</CardTitle>
        <CardDescription>
          Fill in the details to add a new meal to your menu
        </CardDescription>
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
                      onChange={(e) => {
                        field.handleChange(e.target.value);
                        if (!slugManuallyEdited) {
                          form.setFieldValue("slug", slugify(e.target.value));
                        }
                      }}
                      onBlur={field.handleBlur}
                      placeholder="e.g. Beef Biryani Kacchi"
                    />
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            </form.Field>

            <form.Field name="slug">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Slug *</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onChange={(e) => {
                        setSlugManuallyEdited(true);
                        field.handleChange(slugify(e.target.value));
                      }}
                      onBlur={field.handleBlur}
                      placeholder="beef-biryani-kacchi"
                    />
                    <p className="text-xs text-muted-foreground">
                      URL-friendly name (auto-generated from title)
                    </p>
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
                        placeholder="e.g. 350"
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
                      placeholder="Leave empty if no discount"
                    />
                    <p className="text-xs text-muted-foreground">
                      Lower than base price — strikethrough on original
                    </p>
                  </Field>
                )}
              </form.Field>

              {/* 🆕 Flash-sale dates — only when discount_price is set */}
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
                        placeholder="Available quantity"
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
                      placeholder="Optional, e.g. BIR-001"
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
                      placeholder="0 for free delivery"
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
                      <p className="text-xs text-muted-foreground">
                        Comma-separated. Used for search & filtering
                      </p>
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
            description="Upload a thumbnail and up to 5 carousel images"
          >
            <div>
              <FieldLabel>Thumbnail Image *</FieldLabel>
              <p className="text-xs text-muted-foreground mb-2">
                Main image shown in listings
              </p>
              <div className="flex flex-wrap gap-3">
                {thumbnailFile && thumbnailPreview ? (
                  <div className="relative group">
                    <img
                      src={thumbnailPreview}
                      alt={thumbnailFile.name}
                      className="h-24 w-24 rounded-md border object-cover"
                    />
                    <button
                      type="button"
                      onClick={removeThumbnail}
                      className="absolute -top-2 -right-2 rounded-full bg-destructive p-0.5 text-white shadow opacity-0 transition-opacity group-hover:opacity-100"
                      aria-label="Remove thumbnail"
                    >
                      <X className="h-3 w-3" />
                    </button>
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
                Up to {MAX_CAROUSEL} images for the detail page carousel
              </p>
              <div className="flex flex-wrap gap-3">
                {carouselFiles.map((file, idx) => (
                  <div key={idx} className="relative group">
                    <img
                      src={carouselPreviews[idx]}
                      alt={file.name}
                      className="h-20 w-20 rounded-md border object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeCarouselFile(idx)}
                      className="absolute -top-2 -right-2 rounded-full bg-destructive p-0.5 text-white shadow opacity-0 transition-opacity group-hover:opacity-100"
                      aria-label={`Remove ${file.name}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                {carouselFiles.length < MAX_CAROUSEL && (
                  <label className="flex h-20 w-20 cursor-pointer items-center justify-center rounded-md border-2 border-dashed border-muted-foreground/30 hover:border-primary">
                    <Plus className="h-5 w-5 text-muted-foreground" />
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        handleAddCarouselFiles(e.target.files);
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
            const isCreating = isSubmitting || createMealMutation.isPending;
            return (
              <>
                <Button
                  type="button"
                  variant="outline"
                  disabled={isCreating}
                  onClick={() => router.push("/dashboard/meals")}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  form="meal-form"
                  disabled={!canSubmit || isCreating}
                >
                  {isCreating ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Create Meal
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

export default CreateMealForm;
