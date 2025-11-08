import { Id } from "./common";

export interface Favorite extends Id {
  userId: string;
  goodId: string;
  date: string;
  server0_user_id: string;
  server0_product_id: string;
}

