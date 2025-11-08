import { Id } from "./common";

export interface User extends Id {
  uid: string;
  displayName?: string;
  email: string;
  photoURL: string;
}

export interface MyUser extends Id {
  uid: number;
  displayName?: string;
  email: string;
  gender: string;
  token?: string;
  photoURL?: string;
  firstname: string;
  lastname: string;
  emailCheck: boolean;
  phone: string;
  country: string;
  fireuid: string;
}

