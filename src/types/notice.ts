import { Id } from "./common";

export interface Notice extends Id {
  name: string;
  date: string;
  description: string;
}

