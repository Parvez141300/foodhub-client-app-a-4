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
import { PaymentStatus } from "@/types/enums";

const ALL_VALUE = "all";

const PaymentStatusFilter = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialStatus = searchParams.get("payment_status") || ALL_VALUE;
  const [selectedStatus, setSelectedStatus] = useState<string>(initialStatus);

  const handleStatusChange = (value: string) => {
    setSelectedStatus(value);

    const params = new URLSearchParams(searchParams.toString());

    if (value && value !== ALL_VALUE) {
      params.set("payment_status", value);
    } else {
      params.delete("payment_status");
    }

    params.delete("page"); // filter বদলালে page reset

    const queryString = params.toString();
    const url = queryString ? `?${queryString}` : window.location.pathname;
    router.push(url);
  };

  const statusOptions = [
    { value: PaymentStatus.PENDING, label: "Pending" },
    { value: PaymentStatus.SUCCESS, label: "Success" },
    { value: PaymentStatus.FAILED, label: "Failed" },
    { value: PaymentStatus.CANCELLED, label: "Cancelled" },
    { value: PaymentStatus.REFUNDED, label: "Refunded" },
    {
      value: PaymentStatus.PARTIALLY_REFUNDED,
      label: "Partially Refunded",
    },
  ];

  return (
    <div className="max-w-50">
      <Select value={selectedStatus} onValueChange={handleStatusChange}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="All Payment Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_VALUE}>All Payment Status</SelectItem>
          {statusOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default PaymentStatusFilter;
