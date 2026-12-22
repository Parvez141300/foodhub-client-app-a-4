import EditMealForm from "@/components/modules/adminDashboard/EditMealForm/EditMealForm";
import React from "react";

const EditMealPage = async ({
  params,
}: {
  params: Promise<{ id: string }>;
}) => {
  const { id } = await params;
  return (
    <>
      <EditMealForm mealId={id} />
    </>
  );
};

export default EditMealPage;
