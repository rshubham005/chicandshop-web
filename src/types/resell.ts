import { Id } from "./common";

export interface ResellDetail extends Id {
  orderId: string;
  goodId: string;
  num: number;
  detailPrice: number;
  amount: number;
  size: string;
}

export interface ResellDetailView {
  name: string;
  id?: string;
  orderId: string;
  goodId: string;
  num: number;
  detailPrice: number;
  amount: number;
  img: string;
  size: string;
}

