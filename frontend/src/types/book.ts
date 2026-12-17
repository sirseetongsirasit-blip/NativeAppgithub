export interface Category {
  id: number;
  name: string;
  slug: string;
  created_at: string;
}

export interface Product {
  id: number;
  category_id: number | null;
  category_name: string | null;
  title: string;
  author: string;
  publisher: string | null;
  isbn: string | null;
  description: string | null;
  price: string;
  stock: number;
  image_url: string | null;
  is_active: number;
  created_at: string;
  updated_at: string;
}

export interface ApiListResponse<T> {
  data: T[];
}

export interface ApiItemResponse<T> {
  data: T;
}

export interface ApiErrorResponse {
  error: string;
}

export interface FetchProductsParams {
  q?: string;
  categoryId?: number | null;
  signal?: AbortSignal;
}
