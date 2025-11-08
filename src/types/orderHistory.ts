import { Id } from "./common";

export interface OrderHistory extends Id {
  server0_user_id: string;
  server1_user_id: number;
  server1_c_order_id: number;
  server1_order_status_id: number;
  server1_payment_status_id: number;
  message: string;
  response: string;
  hasResponded: boolean;
  viewed: boolean;
}

