export interface RawProduct {
  id: string;
  name: string;
  price: number | null;
  image: string | null;
}

export interface Product {
  id: string;
  name: string;
  price: number | null;
  image: string | null;
  hasImage: boolean;
}

export interface ProductsPage {
  items: Product[];
  hasMore: boolean;
}
