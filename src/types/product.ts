import { Id } from "./common";

export interface Product extends Id {
  _id?: string;
  name: string;
  img: string;
  sort: number;
  price: number;
  subCateId: string;
  weight: number;
  size?: string;
  shelfLife: number;
  storageConditions: string;
  isHot: boolean;
  isNew: boolean;
  description: string;
  date: string;
  isFavorite?: boolean;
  isBag?: boolean;
  cateName?: string;
  rank?: number;
  selectSizeIndex?: number;
  selectSize?: string;
  selectVariantIndex?: number;
  selectVariant?: string;
  featured?: boolean;
  isNewProduct?: boolean;
  gender?: string;
  categories?: string[];
  image?: { link: string; variant: string }[];
  langForms?: [
    { title: string; description: string; origin: string },
    { title: string; description: string; origin: string },
    { title: string; description: string; origin: string }
  ];
  variants?: { name: string; value: string[] }[];
  brand?: string;
  conditionID?: number;
  originID?: string;
  originalPrice?: number;
  sellPrice?: number;
  deffects?: { en: string; fr: string; ar: string };
  variantsCategory: string;
  purshaseYear: Date;
  createdAt: any;
}

