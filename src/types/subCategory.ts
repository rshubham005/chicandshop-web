import { Id } from "./common";

export interface SubCategory extends Id {
  _id?: string;
  genderId: string;
  name: object;
  cateId: string;
  description: string;
  sort: number;
  date: string;
  img: string;
  parentCate: string;
  cateName?: string;
}

