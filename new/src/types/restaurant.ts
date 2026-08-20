import type { CategorySlug } from "@/data/categories";

export type Restaurant = {
  id: string;
  name: string;
  category: CategorySlug | null; // null when upstream's clNm didn't match our known values
  rawCategory: string;
  address: string;
  roadAddress?: string;
  tel?: string; // not provided by the current upstream dataset — always absent for now
  lat?: number;
  lng?: number;
};

export type RestaurantListResponse = {
  items: Restaurant[];
  total: number;
  page: number;
  pageSize: number;
};

export type ApiErrorCode =
  | "INVALID_PARAM"
  | "UPSTREAM_ERROR"
  | "UPSTREAM_TIMEOUT"
  | "QUOTA_EXCEEDED";

export type ApiErrorResponse = {
  error: { code: ApiErrorCode; message: string };
};
