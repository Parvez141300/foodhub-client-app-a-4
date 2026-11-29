// src/components/modules/dashboard/orders/ManageOrderTable.tsx
"use client";

import TanStackDataTable from "@/components/global/tables/TanStackDataTable/TanStackDataTable";
import { useTableQueryParams } from "@/hooks/useTableQueryParams";
import { useQuery } from "@tanstack/react-query";
import { orderTableColumn } from "./column/OrderTableColumn";
import { getUserOrders } from "@/actions/order.action";
import OrderStatusFilter from "./filters/OrderStatusFilter";
import PaymentStatusFilter from "./filters/PaymentStatusFilter";
import PaymentGatewayFilter from "./filters/PaymentGatewayFilter";

const ManageOrderTable = ({ queryString }: { queryString: string }) => {
  const {
    page,
    limit,
    handlePageChange,
    handleLimitChange,
    searchValue,
    handleSearchChange,
    clearFilterKeys,
  } = useTableQueryParams();

  const { data: response, isLoading } = useQuery({
    queryKey: ["user-orders", queryString],
    queryFn: () => getUserOrders(queryString),
  });

  // backend invalid user হলে { message } return করে
  const orders = Array.isArray(response?.data) ? response.data : [];
  const paginationMeta = response?.pagination;

  return (
    <TanStackDataTable
      title="My Orders"
      description="Track and manage your orders"
      columns={orderTableColumn}
      data={orders}
      isLoading={isLoading}
      emptyMessage={"You haven't placed any orders yet."}
      toolbar={{
        search: {
          value: searchValue,
          onChange: handleSearchChange,
          placeholder: "Search by name, phone, meal...",
        },
        filters: (
          <>
            <OrderStatusFilter />
            <PaymentStatusFilter />
            <PaymentGatewayFilter />
          </>
        ),
        onClearFilters: () =>
          clearFilterKeys([
            "search",
            "page",
            "limit",
            "order_status",
            "payment_status",
            "payment_gateway",
          ]),
      }}
      pagination={
        paginationMeta
          ? {
              page,
              limit,
              total: paginationMeta.total,
              totalPages: paginationMeta.totalPage,
              onPageChange: handlePageChange,
              onLimitChange: handleLimitChange,
            }
          : undefined
      }
    />
  );
};

export default ManageOrderTable;
