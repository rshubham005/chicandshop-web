import { Id } from "./common";

export interface ProductPhoto extends Id {
  goodId: string;
  img: string;
  imgName: string;
  link?: string;
  variant?: string;
}

