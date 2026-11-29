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
import { OrderStatus } from "@/types/enums";

const ALL_VALUE = "all";

const OrderStatusFilter = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialStatus = searchParams.get("order_status") || ALL_VALUE;
  const [selectedStatus, setSelectedStatus] = useState<string>(initialStatus);

  const handleStatusChange = (value: string) => {
    setSelectedStatus(value);

    const params = new URLSearchParams(searchParams.toString());

    if (value && value !== ALL_VALUE) {
      params.set("order_status", value);
    } else {
      params.delete("order_status");
    }

    // অন্য filter (page, limit ইত্যাদি) preserve করো
    params.delete("page"); // filter বদলালে page reset

    const queryString = params.toString();
    const url = queryString ? `?${queryString}` : window.location.pathname;
    router.push(url);
  };

  const statusOptions = [
    { value: OrderStatus.PENDING, label: "Pending" },
    { value: OrderStatus.PROCESSING, label: "Processing" },
    { value: OrderStatus.DELIVERED, label: "Delivered" },
    { value: OrderStatus.CANCELLED, label: "Cancelled" },
  ];

  return (
    <div className="max-w-50">
      <Select value={selectedStatus} onValueChange={handleStatusChange}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="All Order Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_VALUE}>All Order Status</SelectItem>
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

export default OrderStatusFilter;