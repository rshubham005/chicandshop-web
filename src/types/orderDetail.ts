import { Id } from "./common";

export interface OrderDetail extends Id {
  orderId: string;
  goodId: string;
  num: number;
  detailPrice: number;
  amount: number;
  server0_user_id: string;
  server0_product_id: string;
  server1_c_order_id: number;
  server1_stock_id: number;
  item_number: number;
  size: string;
  variant: string;
  quantity: number;
  price_pu: number;
  language_key: string;
}

export interface OrderDetailView {
  name: string;
  id?: string;
  orderId: string;
  goodId: string;
  num: number;
  detailPrice: number;
  amount: number;
  img: string;
  server0_user_id: string;
  server0_product_id: string;
  server1_c_order_id: number;
  server1_stock_id: number;
  item_number: number;
  size: string;
  variant: string;
  quantity: number;
  price_pu: number;
  language_key: string;
}

