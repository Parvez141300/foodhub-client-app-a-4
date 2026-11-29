"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PaymentGateway } from "@/types/enums";

const ALL_VALUE = "all";

const PaymentGatewayFilter = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialGateway = searchParams.get("payment_gateway") || ALL_VALUE;
  const [selectedGateway, setSelectedGateway] =
    useState<string>(initialGateway);

  const handleGatewayChange = (value: string) => {
    setSelectedGateway(value);

    const params = new URLSearchParams(searchParams.toString());

    if (value && value !== ALL_VALUE) {
      params.set("payment_gateway", value);
    } else {
      params.delete("payment_gateway");
    }

    params.delete("page"); // filter বদলালে page reset

    const queryString = params.toString();
    const url = queryString ? `?${queryString}` : window.location.pathname;
    router.push(url);
  };

  const gatewayOptions = [
    { value: PaymentGateway.CASH_ON_DELIVERY, label: "Cash on Delivery" },
    { value: PaymentGateway.SSLCOMMERZ, label: "SSLCommerz" },
  ];

  return (
    <div className="max-w-50">
      <Select value={selectedGateway} onValueChange={handleGatewayChange}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="All Payment Methods" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_VALUE}>All Payment Methods</SelectItem>
          {gatewayOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default PaymentGatewayFilter;
