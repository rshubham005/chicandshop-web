import { Id } from "./common";

export interface Account extends Id {
  firstname: string;
  lastname: string;
  telephone: string;
  fax: string;
  bank_company: string;
  bank_address_1: string;
  bank_address_2: string;
  bank_postcode: string;
  bank_city: string;
  bank_zone: string;
  bank_country: string;
  bank_account_code_bank: string;
  bank_account_code_guichet: string;
  bank_account_number: string;
  language_key: string;
  server0_user_id: string;
  server1_user_id: string;
  bank_account_rib_key: string;
  bank_account_iban_key: string;
  bank_account_iban_number: string;
  bank_account_bic_address_swift: string;
}

