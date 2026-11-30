export interface Product {
  id: string;
  name: string;
  price: number | null;
  image: string | null;
}

export interface ProductsPage {
  items: Product[];
  hasMore: boolean;
}
