import { Id } from "./common";

export interface Category extends Id {
  _id?: string;
  name: string;
  sort: number;
  date: string;
}

