export interface CartItem {
  isCheck: boolean;
  num: number;
  name: string;
  img: string;
  id: string;
  price: number;
  size: string;
  dimension?: string;
  _id: string;
  stockId: number;
  variantsSelected: { name: string; value: string }[];
  variant: string;
  variantName: string;
  stockQty: number;
  good: any;
  brandName?: string | null;
}

