"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "@tanstack/react-form";
import { useQuery, useQueryClient } from "@tanstack/react-query";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import FileUploadInputField from "@/components/file-upload-special-1";
import { imageUploadToCloudinary } from "@/lib/image-upload";
import { getAllCategory } from "@/actions/category.action";
import { getAllCuisine } from "@/actions/cuisine.action";
import { getAllDietary } from "@/actions/dietary.action";
import { createMeal } from "@/actions/meal.action";

// 🆕 wysiwyg editor + sanitizer
import { DefaultEditor } from "react-simple-wysiwyg";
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

// ---------- validation ----------
const mealFormSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(250),
  slug: z.string().min(3, "Slug must be at least 3 characters"),
  description: z.string().refine((val) => stripHtml(val).length >= 10, {
    message: "Description must be at least 10 characters of visible text",
  }),

  category_id: z.string().min(1, "Please select a category"),
  cuisine_id: z.string().min(1, "Please select a cuisine"),
  dietary_id: z.string().min(1, "Please select dietary"),

  price: z
    .string()
    .refine((v) => v !== "" && Number(v) >= 1, "Price must be at least 1"),
  discount_price: z.string(),
  stock: z
    .string()
    .refine((v) => v !== "" && Number(v) >= 0, "Stock is required"),
  sku: z.string(),

  delivery_fee: z.string(),
  delivery_time: z.string(),
  tags: z.string(),

  is_available: z.boolean(),
  is_featured: z.boolean(),
});

type MealFormValues = z.infer<typeof mealFormSchema>;

const MAX_CAROUSEL = 5;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

// ---------- component ----------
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

  const form = useForm({
    defaultValues: {
      title: "",
      slug: "",
      description: "",
      category_id: "",
      cuisine_id: "",
      dietary_id: "",
      price: "",
      discount_price: "",
      stock: "",
      sku: "",
      delivery_fee: "",
      delivery_time: "",
      tags: "",
      is_available: true,
      is_featured: false,
    } as MealFormValues,
    validators: {
      onSubmit: mealFormSchema,
    },
    onSubmit: async ({ value }) => {
      if (!thumbnailFile) {
        toast.error("Please upload a thumbnail image");
        return;
      }

      const toastId = toast.loading("Creating meal...");

      try {
        const imageUrl = await imageUploadToCloudinary(thumbnailFile);

        const images = await Promise.all(
          carouselFiles.map(async (file) => ({
            image_url: await imageUploadToCloudinary(file),
          })),
        );

        // ✨ sanitize HTML before sending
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

        const payload = {
          title: value.title,
          slug: value.slug,
          description: cleanDescription, // sanitized HTML
          category_id: value.category_id,
          cuisine_id: value.cuisine_id,
          dietary_id: value.dietary_id,
          price: Number(value.price),
          discount_price: value.discount_price
            ? Number(value.discount_price)
            : null,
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

        const result = await createMeal(payload);
        if (result?.id) {
          toast.success("Meal created successfully", { id: toastId });
          queryClient.invalidateQueries({ queryKey: ["userMeals"] });
          router.push("/dashboard/meals");
        } else {
          toast.error("Failed to create meal", { id: toastId });
        }
      } catch (error: any) {
        toast.error(error?.message || "Failed to create meal", {
          id: toastId,
        });
      }
    },
  });

  const handleAddCarouselFiles = (files: FileList | null) => {
    if (!files) return;
    const incoming = Array.from(files);

    const tooBig = incoming.find((f) => f.size > MAX_FILE_SIZE);
    if (tooBig) {
      toast.error(`"${tooBig.name}" exceeds 5MB limit`);
      return;
    }

    const merged = [...carouselFiles, ...incoming].slice(0, MAX_CAROUSEL);
    setCarouselFiles(merged);
  };

  const removeCarouselFile = (idx: number) => {
    setCarouselFiles(carouselFiles.filter((_, i) => i !== idx));
  };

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
        >
          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="basic">Basic Info</TabsTrigger>
              <TabsTrigger value="pricing">Pricing & Stock</TabsTrigger>
              <TabsTrigger value="media">Media & Settings</TabsTrigger>
            </TabsList>

            {/* ================= TAB 1: BASIC INFO ================= */}
            <TabsContent value="basic" className="space-y-4 pt-4">
              <FieldGroup>
                {/* Title */}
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
                            const val = e.target.value;
                            field.handleChange(val);
                            if (!slugManuallyEdited) {
                              form.setFieldValue("slug", slugify(val));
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

                {/* Slug */}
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

                {/* Description — DefaultEditor */}
                <form.Field name="description">
                  {(field) => {
                    const isInvalid =
                      field.state.meta.isTouched && !field.state.meta.isValid;
                    return (
                      <Field data-invalid={isInvalid}>
                        <FieldLabel htmlFor={field.name}>
                          Description *
                        </FieldLabel>
                        <div
                          className={`rounded-md border ${
                            isInvalid ? "border-destructive" : "border-input"
                          } overflow-hidden`}
                        >
                          <DefaultEditor
                            value={field.state.value}
                            onChange={(e) => field.handleChange(e.target.value)}
                            onBlur={field.handleBlur}
                          />
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Use the toolbar for formatting (bold, lists, links,
                          headings)
                        </p>
                        {isInvalid && (
                          <FieldError errors={field.state.meta.errors} />
                        )}
                      </Field>
                    );
                  }}
                </form.Field>
              </FieldGroup>

              <Separator />

              <FieldGroup>
                {/* Category */}
                <form.Field name="category_id">
                  {(field) => {
                    const isInvalid =
                      field.state.meta.isTouched && !field.state.meta.isValid;
                    return (
                      <Field data-invalid={isInvalid}>
                        <FieldLabel htmlFor={field.name}>Category *</FieldLabel>
                        <Select
                          name={field.name}
                          value={field.state.value}
                          onValueChange={field.handleChange}
                        >
                          <SelectTrigger id={field.name}>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map((c) => (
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

                {/* Cuisine */}
                <form.Field name="cuisine_id">
                  {(field) => {
                    const isInvalid =
                      field.state.meta.isTouched && !field.state.meta.isValid;
                    return (
                      <Field data-invalid={isInvalid}>
                        <FieldLabel htmlFor={field.name}>Cuisine *</FieldLabel>
                        <Select
                          name={field.name}
                          value={field.state.value}
                          onValueChange={field.handleChange}
                        >
                          <SelectTrigger id={field.name}>
                            <SelectValue placeholder="Select cuisine" />
                          </SelectTrigger>
                          <SelectContent>
                            {cuisines.map((c) => (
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

                {/* Dietary */}
                <form.Field name="dietary_id">
                  {(field) => {
                    const isInvalid =
                      field.state.meta.isTouched && !field.state.meta.isValid;
                    return (
                      <Field data-invalid={isInvalid}>
                        <FieldLabel htmlFor={field.name}>Dietary *</FieldLabel>
                        <Select
                          name={field.name}
                          value={field.state.value}
                          onValueChange={field.handleChange}
                        >
                          <SelectTrigger id={field.name}>
                            <SelectValue placeholder="Select dietary" />
                          </SelectTrigger>
                          <SelectContent>
                            {dieteries.map((d) => (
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
              </FieldGroup>
            </TabsContent>

            {/* ================= TAB 2: PRICING & STOCK ================= */}
            <TabsContent value="pricing" className="space-y-4 pt-4">
              <FieldGroup>
                <form.Field name="price">
                  {(field) => {
                    const isInvalid =
                      field.state.meta.isTouched && !field.state.meta.isValid;
                    return (
                      <Field data-invalid={isInvalid}>
                        <FieldLabel htmlFor={field.name}>
                          Price (৳) *
                        </FieldLabel>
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
                        Lower than base price — shows strikethrough on original
                      </p>
                    </Field>
                  )}
                </form.Field>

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
                        placeholder="Optional product code, e.g. BIR-001"
                      />
                    </Field>
                  )}
                </form.Field>
              </FieldGroup>
            </TabsContent>

            {/* ================= TAB 3: MEDIA & SETTINGS ================= */}
            <TabsContent value="media" className="space-y-4 pt-4">
              <div>
                <FieldLabel>Thumbnail Image *</FieldLabel>
                <p className="text-xs text-muted-foreground mb-2">
                  Main image shown in listings
                </p>
                <FileUploadInputField
                  onImageChage={(files: File[]) =>
                    setThumbnailFile(files[0] || null)
                  }
                  existingImage={undefined}
                  disabled={false}
                />
              </div>

              <Separator />

              <div>
                <FieldLabel>Additional Images</FieldLabel>
                <p className="text-xs text-muted-foreground mb-2">
                  Up to {MAX_CAROUSEL} images for the detail page carousel
                </p>
                <div className="flex flex-wrap gap-3">
                  {carouselFiles.map((file, idx) => (
                    <div key={idx} className="relative group">
                      <img
                        src={URL.createObjectURL(file)}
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

              <Separator />

              <FieldGroup>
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
                      <FieldLabel htmlFor={field.name}>
                        Delivery Time
                      </FieldLabel>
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
              </FieldGroup>

              <Separator />

              <div className="space-y-4">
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
              </div>
            </TabsContent>
          </Tabs>
        </form>
      </CardContent>

      <CardFooter className="flex justify-end gap-2 border-t pt-6">
        <form.Subscribe
          selector={(state) => [state.canSubmit, state.isSubmitting]}
          children={([canSubmit, isSubmitting]) => (
            <>
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={() => router.push("/dashboard/meals")}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                form="meal-form"
                disabled={!canSubmit || isSubmitting}
              >
                {isSubmitting ? (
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
          )}
        />
      </CardFooter>
    </Card>
  );
};

export default CreateMealForm;
