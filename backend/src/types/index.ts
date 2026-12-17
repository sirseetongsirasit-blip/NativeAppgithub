export interface Category {
  id: number;
  name: string;
  slug: string;
  created_at: Date | string;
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
  created_at: Date | string;
  updated_at: Date | string;
}

export interface ProductFilters {
  q?: string;
  categoryId?: number;
}
