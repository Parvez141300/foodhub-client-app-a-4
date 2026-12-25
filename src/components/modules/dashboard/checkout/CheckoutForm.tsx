"use client";

import * as React from "react";
import { useForm } from "@tanstack/react-form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import * as z from "zod";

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
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import Link from "next/link";
import { BaggageClaim } from "lucide-react";

import divisionData from "@/data/bangladesh-divisions-districts.json";
import { getCurrentUser } from "@/actions/user.action";
import { getUserCart } from "@/actions/cart.action";
import { createUserOrder } from "@/actions/order.action";
import LoadingCircleSpinner from "@/components/global/LoadingCircleSpinner";

const formSchema = z.object({
  name: z.string().min(5, "name must be at least 5 characters."),
  phone: z.string().min(5, "phone must be at least 5 characters."),
  division: z.string().min(1, "Division is Required"),
  district: z.string().min(1, "District is Required"),
  thana: z.string().min(1, "thana is required"),
  area: z.string().min(1, "area is required"),
  street: z.string(),
  postal_code: z.string(),
});

export function CheckoutForm() {
  const [selectedDivision, setSelectedDivision] = React.useState("");
  const [districts, setDistricts] = React.useState<string[]>([]);
  const queryClient = useQueryClient();

  // ============================================================
  // QUERIES
  // ============================================================

  const { data: userData, isLoading: userLoading } = useQuery({
    queryKey: ["current-user"],
    queryFn: async () => (await getCurrentUser())?.user ?? null,
    staleTime: 5 * 60 * 1000,
  });

  const { data: cartData, isLoading: cartLoading } = useQuery({
    queryKey: ["user-cart"],
    queryFn: () => getUserCart(userData!.id),
    enabled: !!userData?.id,
    staleTime: 60 * 1000,
  });

  // ✅ FIX — cartData.data IS the ICart object (not an array)
  //    Shape: { data: { id, user_id, cartItems: [...] }, pagination: {...} }
  const orderData = cartData?.data ?? null;

  const loading = userLoading || cartLoading;

  const orderSubtotal =
    orderData?.cartItems?.reduce(
      (acc: number, curr: any) => curr.quantity * curr.meal.price + acc,
      0,
    ) ?? 0;

  // ============================================================
  // MUTATION — place order
  // ============================================================

  const createOrderMutation = useMutation({
    mutationFn: createUserOrder,
    onMutate: () => ({ toastId: toast.loading("Processing Checkout") }),
    onSuccess: (result: any, _vars, ctx) => {
      if (result?.id) {
        toast.success("Successfully ordered", { id: ctx?.toastId });
        queryClient.invalidateQueries({ queryKey: ["user-cart"] });
        queryClient.invalidateQueries({ queryKey: ["cart"] });
        queryClient.invalidateQueries({ queryKey: ["user-orders"] });
      } else {
        toast.error("Failed to order", { id: ctx?.toastId });
      }
    },
    onError: (error: any, _vars, ctx) => {
      toast.error(error?.message || "Failed to order", {
        id: ctx?.toastId,
      });
    },
  });

  // ============================================================
  // District sync
  // ============================================================
  React.useEffect(() => {
    if (selectedDivision) {
      const division = divisionData.divisions.find(
        (div) => div.name === selectedDivision,
      );
      setDistricts(division?.districts || []);
    } else {
      setDistricts([]);
    }
  }, [selectedDivision]);

  // ============================================================
  // FORM
  // ============================================================
  const form = useForm({
    defaultValues: {
      name: "",
      phone: "",
      division: "",
      district: "",
      thana: "",
      area: "",
      street: "",
      postal_code: "",
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      if (!orderData?.cartItems?.length) {
        return toast.error("There are no cart items to order");
      }
      if (!userData?.id) {
        return toast.error("Please log in to place an order");
      }

      const orderObject = {
        ...value,
        user_id: userData.id,
        cartItems: [...orderData.cartItems],
      };

      createOrderMutation.mutate(orderObject as any);
    },
  });

  const orderLoading = createOrderMutation.isPending;

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <div className="flex flex-col lg:flex-row gap-5">
      <Card className="lg:basis-2/3">
        <CardHeader>
          <CardTitle>Billing details</CardTitle>
          <CardDescription>
            Please fill out the form carefully. By following this information
            you will get your food parcel.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            id="checkout-form"
            onSubmit={(e) => {
              e.preventDefault();
              form.handleSubmit();
            }}
          >
            <FieldGroup>
              {/* name & phone */}
              <div className="flex flex-col md:flex-row items-center gap-7">
                <form.Field
                  name="name"
                  children={(field) => {
                    const isInvalid =
                      field.state.meta.isTouched && !field.state.meta.isValid;
                    return (
                      <Field data-invalid={isInvalid}>
                        <FieldLabel htmlFor={field.name}>Name</FieldLabel>
                        <Input
                          id={field.name}
                          name={field.name}
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          aria-invalid={isInvalid}
                          placeholder="Enter Your Name"
                        />
                        {isInvalid && (
                          <FieldError errors={field.state.meta.errors} />
                        )}
                      </Field>
                    );
                  }}
                />
                <form.Field
                  name="phone"
                  children={(field) => {
                    const isInvalid =
                      field.state.meta.isTouched && !field.state.meta.isValid;
                    return (
                      <Field data-invalid={isInvalid}>
                        <FieldLabel htmlFor={field.name}>Phone</FieldLabel>
                        <Input
                          id={field.name}
                          name={field.name}
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          aria-invalid={isInvalid}
                          placeholder="Enter your phone number"
                        />
                        {isInvalid && (
                          <FieldError errors={field.state.meta.errors} />
                        )}
                      </Field>
                    );
                  }}
                />
              </div>

              {/* division */}
              <form.Field
                name="division"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Division</FieldLabel>
                      <Select
                        name={field.name}
                        value={field.state.value}
                        onValueChange={(value) => {
                          setSelectedDivision(value);
                          field.handleChange(value);
                        }}
                      >
                        <SelectTrigger aria-invalid={isInvalid}>
                          <SelectValue placeholder="Select Division" />
                        </SelectTrigger>
                        <SelectContent position="item-aligned">
                          {divisionData.divisions.map((div) => (
                            <SelectItem key={div.id} value={div.name}>
                              {div.name}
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
              />

              {/* district */}
              <form.Field
                name="district"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>District</FieldLabel>
                      <Select
                        name={field.name}
                        value={field.state.value}
                        onValueChange={(value) => {
                          field.handleChange(value);
                        }}
                        disabled={districts.length === 0}
                      >
                        <SelectTrigger aria-invalid={isInvalid}>
                          <SelectValue placeholder="Select District" />
                        </SelectTrigger>
                        <SelectContent position="item-aligned">
                          {districts.map((district, index) => (
                            <SelectItem key={index} value={district}>
                              {district}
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
              />

              {/* thana */}
              <form.Field
                name="thana"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Thana</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        placeholder="Enter your thana"
                      />
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  );
                }}
              />

              {/* area */}
              <form.Field
                name="area"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Area</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        placeholder="Enter your area"
                      />
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  );
                }}
              />

              {/* street */}
              <form.Field
                name="street"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Street</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        placeholder="Enter Your street address"
                      />
                    </Field>
                  );
                }}
              />

              {/* postal code */}
              <form.Field
                name="postal_code"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Postal Code</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        placeholder="Enter your postal code"
                      />
                    </Field>
                  );
                }}
              />
            </FieldGroup>
          </form>
        </CardContent>
        <CardFooter>
          <Field orientation="horizontal">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                form.reset();
                setDistricts([]);
                setSelectedDivision("");
              }}
            >
              Reset
            </Button>
          </Field>
        </CardFooter>
      </Card>

      <Card className="lg:basis-1/3">
        <CardHeader>
          <CardTitle className="mb-5">Your Order</CardTitle>
          <Separator />
        </CardHeader>
        {loading ? (
          <LoadingCircleSpinner />
        ) : !orderData?.cartItems?.length ? (
          <CardContent className="py-8 text-center text-muted-foreground">
            Your cart is empty.{" "}
            <Link href="/meals" className="text-primary hover:underline">
              Browse meals
            </Link>
          </CardContent>
        ) : (
          <>
            <CardContent className="space-y-5">
              <div className="flex justify-between items-center">
                <span className="font-semibold">Meal</span>
                <span className="font-semibold">Regular Price</span>
              </div>
              {orderData.cartItems.map((item: any) => (
                <div
                  key={item?.id}
                  className="flex justify-between items-center"
                >
                  <span>{item?.meal?.title}</span>
                  <span>{item?.meal?.price}</span>
                </div>
              ))}
              <Separator />
              <div className="flex justify-between items-center">
                <span className="font-semibold">Meal</span>
                <span className="font-semibold">Sub Total</span>
              </div>
              {orderData.cartItems.map((item: any) => (
                <div
                  key={item?.id}
                  className="flex justify-between items-center"
                >
                  <span>
                    {item?.meal?.title} × {item?.quantity}
                  </span>
                  <span>{item?.meal?.price * item?.quantity}</span>
                </div>
              ))}
              <Separator />
              <div className="flex justify-between items-center">
                <span>Sub Total</span>
                <span>{orderSubtotal}</span>
              </div>
              <Separator />
              <div className="flex justify-between items-center">
                <span>Shipping</span>
                <span>0</span>
              </div>
              <Separator />
              <div className="flex justify-between items-center">
                <span>Total Price</span>
                <span>{orderSubtotal + 0}</span>
              </div>
              <Separator />

              {/* payment system */}
              <RadioGroup defaultValue="plus" className="max-w-sm">
                <FieldLabel htmlFor="plus-plan">
                  <Field orientation="horizontal">
                    <FieldContent>
                      <FieldTitle>SSL Commerz</FieldTitle>
                      <FieldDescription>
                        Secure payment with this payment gateway.
                      </FieldDescription>
                    </FieldContent>
                    <RadioGroupItem value="plus" id="plus-plan" />
                  </Field>
                </FieldLabel>
                <FieldLabel htmlFor="pro-plan">
                  <Field orientation="horizontal">
                    <FieldContent>
                      <FieldTitle>Cash On Delivery</FieldTitle>
                      <FieldDescription>
                        Pay when you receive your order.
                      </FieldDescription>
                    </FieldContent>
                    <RadioGroupItem value="pro" id="pro-plan" />
                  </Field>
                </FieldLabel>
              </RadioGroup>

              <CardDescription>
                Your personal data will be used to process your order, support
                your experience throughout this website, and for other purposes
                described in our{" "}
                <Link
                  href="/terms-and-conditions"
                  className="hover:underline text-primary"
                >
                  Terms and Conditions
                </Link>
              </CardDescription>
            </CardContent>
            <CardFooter>
              <Button
                type="submit"
                form="checkout-form"
                className="w-full"
                disabled={orderLoading}
              >
                {orderLoading ? (
                  <>
                    <BaggageClaim /> Ordering...
                  </>
                ) : (
                  <>
                    <BaggageClaim /> Place Order
                  </>
                )}
              </Button>
            </CardFooter>
          </>
        )}
      </Card>
    </div>
  );
}
