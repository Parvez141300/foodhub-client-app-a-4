import { env } from "@/env";
import { httpClient } from "@/lib/http/httpClient";
import { ICompare } from "@/types/compare.type";
import { IPaginatedData } from "@/types/pagination.type";

const BACKEND_URL = env.BACKEND_URL;

const createCompare = async ({
  sessionId,
  mealId,
}: {
  sessionId: string;
  mealId: string;
}) => {
  return httpClient.post(`${BACKEND_URL}/api/compare`, {
    session_id: sessionId,
    meal_id: mealId,
  });
};

const getUserCompare = async (queryString?: string, sessionId?: string) => {
  const params = new URLSearchParams(queryString ?? "");
  if (sessionId) params.set("session_id", sessionId);
  const qs = params.toString();

  return httpClient.get<IPaginatedData<ICompare>>(
    `${BACKEND_URL}/api/compare${qs ? `?${qs}` : ""}`
  );
};

const deleteCompareItem = async ({
  compareId,
  mealId,
  sessionId,
}: {
  compareId: string;
  mealId: string;
  sessionId: string;
}) => {
  return httpClient.delete(`${BACKEND_URL}/api/compare/${compareId}`, {
    meal_id: mealId,
    session_id: sessionId,
  });
};

export const compareService = {
  createCompare,
  getUserCompare,
  deleteCompareItem,
};