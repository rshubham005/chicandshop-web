import { Id } from "./common";

export interface Address extends Id {
  email?: string;
  userId: string;
  name: string;
  phone: string;
  date: string;
  company: string;
  firstname: string;
  lastname: string;
  line_1: string;
  line_2: string;
  line_3: string;
  city: string;
  zip_postcode: string;
  state_province_country: string;
  country: string;
  other_details: string;
  language_key: string;
  server0_user_id: string;
  server1_user_id: string;
  geoloc_latitude: string;
  geoloc_longitude: string;
  geoloc_name: string;
  geoloc_key: string;
}

