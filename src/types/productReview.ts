import { Id } from "./common";

export interface ProductReview extends Id {
  goodId: string;
  uid: string;
  description: string;
  date: string;
  userName?: string;
}

