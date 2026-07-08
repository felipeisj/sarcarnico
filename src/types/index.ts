export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image_url?: string;
  created_at?: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description?: string;
  price: number;
  offer_price?: number;
  wholesale_price?: number;
  image_url?: string;
  image_url_2?: string;
  image_url_3?: string;
  category_id?: string;
  in_stock: boolean;
  low_stock: boolean;
  featured: boolean;
  supplier?: string;
  stock_quantity?: number;
  expiration_date?: string;
  created_at?: string;
  updated_at?: string;
}

export interface CatalogFilters {
  search: string;
  categorySlug: string;
  onlyOffers: boolean;
  sortBy: 'price-asc' | 'price-desc' | 'featured' | 'newest';
}
