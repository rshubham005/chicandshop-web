import { Id } from "./common";

export interface ProductStock extends Id {
  server0_product_id: string;
  size: string;
  variant: string;
  quantity: string;
}

