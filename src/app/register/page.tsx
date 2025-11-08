"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { authService, RegisterDetails } from "@/lib/services/authService";
import { useAuthStore } from "@/store/authStore";
import { useUIStore } from "@/store/uiStore";
import { usePlatform } from "@/lib/hooks/usePlatform";
import { CustomHeader } from "@/components/layout/CustomHeader";
import { Loader } from "@/components/common/Loader";
import apiClient from "@/lib/api/client";
import styles from "./styles.module.scss";

interface RegisterForm {
  email: string;
  name: string;
  lastname: string;
  country: string;
  phone: string;
  password: string;
  confirmPassword: string;
  termsAndPolicy: boolean;
}

interface Country {
  [key: string]: string; // Country name as key
}

export default function RegisterPage() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { width } = usePlatform();
  const { showToast } = useUIStore();

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [countries, setCountries] = useState<Country>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isSmall = width < 576;
  const defaultPhoneIndex = "+974";

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isValid },
    watch,
    reset,
  } = useForm<RegisterForm>({
    mode: "onChange",
    defaultValues: {
      email: "",
      name: "",
      lastname: "",
      country: "",
      phone: "",
      password: "",
      confirmPassword: "",
      termsAndPolicy: false,
    },
  });

  const countryValue = watch("country");
  const passwordValue = watch("password");

  useEffect(() => {
    // Load countries
    loadCountries();
  }, []);

  const loadCountries = async () => {
    try {
      // TODO: Replace with actual API endpoint
      // For now, using a mock or common countries list
      const response = await apiClient.get("/api0/countries");
      if (response.data) {
        // Convert array or object to the expected format
        if (Array.isArray(response.data)) {
          const countryMap: Country = {};
          response.data.forEach((country: string | { name: string; code: string }) => {
            if (typeof country === "string") {
              countryMap[country] = country;
            } else {
              countryMap[country.name] = country.name;
            }
          });
          setCountries(countryMap);
        } else {
          setCountries(response.data);
        }
      }
    } catch (error) {
      console.error("Failed to load countries:", error);
      // Fallback to common countries
      const fallbackCountries: Country = {
        Qatar: "Qatar",
        "United Arab Emirates": "United Arab Emirates",
        "Saudi Arabia": "Saudi Arabia",
        Kuwait: "Kuwait",
        Bahrain: "Bahrain",
        Oman: "Oman",
      };
      setCountries(fallbackCountries);
    } finally {
      setIsLoading(false);
    }
  };

  const validatePhone = (phone: string, country: string): boolean | string => {
    if (!phone) {
      return t("phoneRequired") || "Phone is required";
    }
    if (!country) {
      return t("countryRequired") || "Country is required";
    }

    // Basic phone validation - can be enhanced with libphonenumber-js
    // For now, just check if it's a valid number
    const phoneRegex = /^[0-9]+$/;
    if (!phoneRegex.test(phone)) {
      return t("phoneInvalid") || "Invalid phone number";
    }

    // TODO: Implement country-specific phone validation using libphonenumber-js
    // For now, accept any numeric phone number
    return true;
  };

  const validatePasswordMatch = (confirmPassword: string): boolean | string => {
    if (confirmPassword !== passwordValue) {
      return t("passwordMismatch") || "Passwords do not match";
    }
    return true;
  };

  const onSubmit = async (data: RegisterForm) => {
    if (!data.termsAndPolicy) {
      showToast(
        t("terms") ||
          "Please read and check our Terms and Conditions and Privacy Policy to complete your registration."
      );
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const playerId = typeof window !== "undefined" ? localStorage.getItem("playerId") || "" : "";
      const pushToken = typeof window !== "undefined" ? localStorage.getItem("pushToken") || "" : "";

      const registerDetails: Omit<RegisterDetails, "email" | "password"> = {
        first_name: data.name,
        last_name: data.lastname,
        text_name: `${data.name.toLowerCase()}${data.lastname.toLowerCase()}`,
        oneSignal_player_id: playerId || undefined,
        oneSignal_pushToken: pushToken || undefined,
        oneSignal_segment: "Customers",
        gender: "Unknown",
        phone: data.phone,
        terms_and_condition_accepted: true,
        lang_key: i18n.language || "en",
        country: data.country,
      };

      await authService.register(data.email, data.password, registerDetails);

      // Show success message
      showToast(
        t("emailCheck") ||
          "A verification email has been sent to your email account! (Please check your SPAM)"
      );

      // Navigate to login
      router.push("/login");
    } catch (error: any) {
      console.error("Register error:", error);

      let errorMsg = "";
      const errorData = error.response?.data;

      if (errorData) {
        // Check for duplicate email/phone
        if (errorData.keyPattern?.phone === 1) {
          errorMsg = `User with the Phone number ${errorData.keyValue?.phone} already exists. If you forgot your password, reset it.`;
        } else if (errorData.keyPattern?.email === 1) {
          errorMsg = `User with the Email ${errorData.keyValue?.email} already exists. If you forgot your password, reset it.`;
        } else {
          // Try to get translated error message
          errorMsg =
            errorData[i18n.language] ||
            errorData.message ||
            errorData.en ||
            t("registerError") ||
            "Registration failed. Please try again.";
        }
      } else {
        errorMsg = error.message || t("registerError") || "Registration failed. Please try again.";
      }

      setErrorMessage(errorMsg);
      showToast(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForm = () => {
    reset();
  };

  const handleOpenTerms = () => {
    // TODO: Open Terms & Conditions modal/page
    router.push("/terms");
  };

  const handleOpenPolicy = () => {
    // TODO: Open Privacy Policy modal/page
    router.push("/privacy");
  };

  if (isLoading) {
    return <Loader />;
  }

  return (
    <div className={styles.registerPage}>
      <CustomHeader />
      <div className={styles.content}>
        <div className={styles.grid}>
          <div className={styles.titleRow}>
            <h5>REGISTER</h5>
          </div>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className={styles.registerRow}>
              <div className={styles.fieldCol}>
                <span className={styles.requiredText}>
                  All Fields marked with a * are required
                </span>
              </div>

              <div className={styles.fieldCol}>
                <label>{isSmall ? `${t("firstname")?.toUpperCase()} *` : "First Name *"}</label>
                <div className={styles.inputWrapper}>
                  <input
                    type="text"
                    {...register("name", {
                      required: t("nameRequired") || "First name is required",
                      minLength: {
                        value: 3,
                        message: t("nameInvalid") || "First name must be at least 3 characters",
                      },
                    })}
                    placeholder={isSmall ? `${t("firstname")?.toUpperCase()} *` : ""}
                    className={styles.input}
                  />
                </div>
                {errors.name && (
                  <span className={styles.errorText}>{errors.name.message}</span>
                )}
              </div>

              <div className={styles.fieldCol}>
                <label>{isSmall ? `${t("lastname")?.toUpperCase()} *` : "Last Name *"}</label>
                <div className={styles.inputWrapper}>
                  <input
                    type="text"
                    {...register("lastname", {
                      required: t("nameRequired") || "Last name is required",
                      minLength: {
                        value: 3,
                        message: t("nameInvalid") || "Last name must be at least 3 characters",
                      },
                    })}
                    placeholder={isSmall ? `${t("lastname")?.toUpperCase()} *` : ""}
                    className={styles.input}
                  />
                </div>
                {errors.lastname && (
                  <span className={styles.errorText}>{errors.lastname.message}</span>
                )}
              </div>

              <div className={styles.fieldCol}>
                <label>{isSmall ? `${t("residenceCountry")?.toUpperCase()} *` : "Country *"}</label>
                <div className={styles.inputWrapper}>
                  <Controller
                    name="country"
                    control={control}
                    rules={{ required: t("countryRequired") || "Country is required" }}
                    render={({ field }) => (
                      <select
                        {...field}
                        className={styles.select}
                        placeholder={isSmall ? `${t("residenceCountry")?.toUpperCase()} *` : ""}
                      >
                        <option value="">{isSmall ? `${t("residenceCountry")?.toUpperCase()} *` : "Select Country"}</option>
                        {Object.keys(countries).map((countryKey) => (
                          <option key={countryKey} value={countryKey}>
                            {countryKey}
                          </option>
                        ))}
                      </select>
                    )}
                  />
                </div>
                {errors.country && (
                  <span className={styles.errorText}>{errors.country.message}</span>
                )}
              </div>

              <div className={styles.fieldCol}>
                <label>{isSmall ? `${t("phone")?.toUpperCase()} *` : "Phone *"}</label>
                <div className={styles.inputWrapper}>
                  <input
                    type="tel"
                    inputMode="numeric"
                    {...register("phone", {
                      required: t("phoneRequired") || "Phone is required",
                      validate: (value) => validatePhone(value, countryValue),
                    })}
                    placeholder={isSmall ? `${t("phone")?.toUpperCase()} *` : ""}
                    className={styles.input}
                  />
                </div>
                {errors.phone && (
                  <span className={styles.errorText}>{errors.phone.message}</span>
                )}
              </div>

              <div className={styles.fieldCol}>
                <label>{isSmall ? `${t("mail")?.toUpperCase()} *` : "Email *"}</label>
                <div className={styles.inputWrapper}>
                  <input
                    type="email"
                    {...register("email", {
                      required: t("emailRequired") || "Email is required",
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: t("mailInvalid") || "Invalid email address",
                      },
                    })}
                    placeholder={isSmall ? `${t("mail")?.toUpperCase()} *` : ""}
                    className={styles.input}
                  />
                </div>
                {errors.email && (
                  <span className={styles.errorText}>{errors.email.message}</span>
                )}
              </div>

              <div className={styles.fieldCol}>
                <label>{isSmall ? `${t("enterpassword")?.toUpperCase()} *` : "Password *"}</label>
                <div className={styles.inputWrapper}>
                  <input
                    type="password"
                    {...register("password", {
                      required: t("passwordRequired") || "Password is required",
                    })}
                    placeholder={isSmall ? `${t("enterpassword")?.toUpperCase()} *` : ""}
                    className={styles.input}
                  />
                </div>
              </div>

              <div className={styles.fieldCol}>
                <label>{isSmall ? `${t("renterpassword")?.toUpperCase()} *` : "Confirm Password *"}</label>
                <div className={styles.inputWrapper}>
                  <input
                    type="password"
                    {...register("confirmPassword", {
                      required: t("passwordRequired") || "Please confirm your password",
                      validate: validatePasswordMatch,
                    })}
                    placeholder={isSmall ? `${t("renterpassword")?.toUpperCase()} *` : ""}
                    className={styles.input}
                  />
                </div>
                {errors.confirmPassword && (
                  <span className={styles.errorText}>
                    {errors.confirmPassword.message}
                  </span>
                )}
              </div>

              <div className={styles.termsCol}>
                <div className={styles.terms}>
                  <div className={styles.termsCheckCol}>
                    <input
                      type="checkbox"
                      id="termsAndPolicy"
                      {...register("termsAndPolicy", {
                        required: t("termsRequired") || "You must accept the terms and conditions",
                      })}
                      className={styles.checkbox}
                    />
                  </div>
                  <div className={styles.termsTextCol}>
                    <span>
                      {t("readAccept") || "I have read and accept the"}{" "}
                      <button
                        type="button"
                        className={styles.link}
                        onClick={handleOpenTerms}
                      >
                        {t("terms") || "Terms and Conditions"}
                      </button>{" "}
                      {t("and") || "and"}{" "}
                      <button
                        type="button"
                        className={styles.link}
                        onClick={handleOpenPolicy}
                      >
                        {t("privacyPolicy") || "Privacy Policy"}
                      </button>
                    </span>
                  </div>
                </div>
              </div>

              <div className={styles.buttonCol}>
                <button
                  type="button"
                  className={styles.resetBtn}
                  onClick={handleResetForm}
                  disabled={!watch().name && !watch().email}
                >
                  RESET
                </button>
                <button
                  type="submit"
                  className={styles.sendBtn}
                  disabled={!isValid || isSubmitting}
                >
                  {isSubmitting ? "Registering..." : "SEND"}
                </button>
              </div>

              {errorMessage && (
                <div className={styles.errorMessage}>{errorMessage}</div>
              )}
            </div>
          </form>
        </div>
      </div>
      {(width < 768) && <div className={styles.offsetRow}></div>}
    </div>
  );
}

