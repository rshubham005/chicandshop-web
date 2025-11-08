"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import Image from "next/image";
import Link from "next/link";
import { FiX } from "react-icons/fi";
import { authService } from "@/lib/services/authService";
import { useAuthStore } from "@/store/authStore";
import { useUIStore } from "@/store/uiStore";
import { usePlatform } from "@/lib/hooks/usePlatform";
import { CustomHeader } from "@/components/layout/CustomHeader";
import { Loader } from "@/components/common/Loader";
import styles from "./styles.module.scss";

interface LoginForm {
  email: string;
  pwd: string;
  rememberMe?: boolean;
}

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useTranslation();
  const { isMobileWeb, isTabletWeb, width } = usePlatform();
  const { setUser } = useAuthStore();
  const { showToast } = useUIStore();

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [emailUncheckedAccess, setEmailUncheckedAccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    setValue,
    watch,
  } = useForm<LoginForm>({
    mode: "onChange",
    defaultValues: {
      email: "",
      pwd: "",
      rememberMe: false,
    },
  });

  const [showPassword, setShowPassword] = useState(false);
  const email = watch("email");
  const isSmall = width < 577;

  useEffect(() => {
    // Load saved email/password from localStorage if remember me was checked
    const savedEmail = typeof window !== "undefined" ? localStorage.getItem("email") : null;
    const savedPassword = typeof window !== "undefined" ? localStorage.getItem("pass") : null;

    if (savedEmail) {
      setValue("email", savedEmail);
    }
    if (savedPassword) {
      setValue("pwd", savedPassword);
    }

    setIsLoading(false);
  }, [setValue]);

  const onSubmit = async (data: LoginForm) => {
    setIsSubmitting(true);
    setErrorMessage(null);
    setEmailUncheckedAccess(false);

    try {
      const response = await authService.login(data.email, data.pwd);

      if (response) {
        // Store email/password if remember me is checked
        if (data.rememberMe) {
          localStorage.setItem("email", data.email);
          localStorage.setItem("pass", data.pwd);
        } else {
          localStorage.removeItem("email");
          localStorage.removeItem("pass");
        }

        // Check email verification
        if (response.emailCheck) {
          // Set user in store
          setUser(response);

          // Load wishlist
          // TODO: Load wishlist from API

          // Handle redirect
          const returnUrl = getReturnUrl(searchParams.get("returnUrl"));
          if (returnUrl) {
            router.push(returnUrl);
          } else {
            router.push("/luxury/home");
          }
        } else {
          // Email not verified
          setEmailUncheckedAccess(true);
          showToast(
            t("emailCheckMessage") ||
              "Email verification required! Please check your email."
          );
        }
      } else {
        setErrorMessage(
          t("signinFail") || "Login failed. Please check your credentials."
        );
      }
    } catch (error: any) {
      console.error("Login error:", error);
      const errorMsg =
        error.response?.data?.[t("language")] ||
        error.response?.data?.message ||
        error.message ||
        t("signinFail") ||
        "Login failed. Please try again.";

      setErrorMessage(errorMsg);
      showToast(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getReturnUrl = (url: string | null): string => {
    if (url && url.includes("returnUrl")) {
      const returnUrl = url.split("returnUrl=")[1];
      return returnUrl ? decodeURIComponent(returnUrl) : "";
    }
    return "";
  };

  const handleResetPassword = async () => {
    if (!email) {
      showToast(t("emailEmpty") || "Please enter your email address");
      return;
    }

    try {
      setIsSubmitting(true);
      const device = typeof navigator !== "undefined" ? navigator.userAgent : "";
      
      await authService.requestPasswordReset({
        email: email.toLowerCase(),
        lang_key: t("language") || "en",
        device,
        browser: "",
        ipAddress: "",
        country: "",
      });

      showToast(
        t("resetRequest") ||
          "Reset link has been sent to your email account"
      );
    } catch (error: any) {
      const errorMsg =
        error.response?.data?.[t("language")] ||
        error.response?.data?.message ||
        error.message ||
        "Failed to send reset email. Please try again.";

      showToast(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenRegister = () => {
    router.push("/register");
  };

  const handleNavHome = () => {
    router.push("/luxury/home");
  };

  if (isLoading) {
    return <Loader />;
  }

  // Mobile/Tablet web - full page
  if ((isMobileWeb || isTabletWeb) && !isSmall) {
    return (
      <div className={styles.loginPage}>
        <CustomHeader />
        <div className={styles.content}>
          <div className={styles.contentCol}>
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className={styles.loginRow}>
                <div className={styles.titleCol}>
                  <h6>REGISTERED CUSTOMERS</h6>
                </div>
                <div className={styles.fieldCol}>
                  <label>EMAIL ADDRESS *</label>
                  <div className={styles.inputWrapper}>
                    <input
                      type="text"
                      {...register("email", {
                        required: t("emailRequired") || "Email is required",
                        pattern: {
                          value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                          message: t("mailInvalid") || "Invalid email address",
                        },
                      })}
                      placeholder={t("email") || "Email"}
                      className={styles.input}
                    />
                  </div>
                  {errors.email && (
                    <span className={styles.errorText}>
                      {errors.email.message}
                    </span>
                  )}
                </div>
                <div className={styles.fieldCol}>
                  <label>PASSWORD *</label>
                  <div className={styles.inputWrapper}>
                    <input
                      type={showPassword ? "text" : "password"}
                      {...register("pwd", {
                        required: t("passwordRequired") || "Password is required",
                      })}
                      placeholder={t("password") || "Password"}
                      className={styles.input}
                    />
                    <button
                      type="button"
                      className={styles.togglePassword}
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>
                <div className={styles.fieldCol}>
                  <div className={styles.rememberItem}>
                    <input
                      type="checkbox"
                      id="rememberMe"
                      {...register("rememberMe")}
                      className={styles.checkbox}
                    />
                    <label htmlFor="rememberMe">Remember me</label>
                  </div>
                </div>
                <div className={styles.forgotPwdCol}>
                  <button
                    type="button"
                    className={styles.forgotPwdText}
                    onClick={handleResetPassword}
                  >
                    Forgot My Password
                  </button>
                </div>
                <div className={styles.fieldCol}>
                  <button
                    type="submit"
                    className={styles.loginBtn}
                    disabled={!isValid || isSubmitting}
                  >
                    {isSubmitting ? "Logging in..." : "Login"}
                  </button>
                </div>
                {errorMessage && (
                  <div className={styles.errorMessage}>{errorMessage}</div>
                )}
                {emailUncheckedAccess && (
                  <div className={styles.errorMessage}>
                    {t("emailCheckMessage") ||
                      "Email verification required! Please check your email."}
                  </div>
                )}
              </div>
            </form>
            <div className={styles.divider}></div>
            <div className={styles.registerRow}>
              <div className={styles.titleCol}>
                <h6>NEW CUSTOMERS</h6>
              </div>
              <div className={styles.fieldCol}>
                <p className={styles.textCenter}>
                  Registering is easy. Just fill in the form in the next page
                  and start enjoying the benefits of having your own Account!
                </p>
              </div>
              <div className={styles.fieldCol}>
                <button
                  type="button"
                  className={styles.registerBtn}
                  onClick={handleOpenRegister}
                >
                  Register
                </button>
              </div>
              <div className={styles.fieldCol}>
                <Link href="/verify-email" className={styles.linkText}>
                  {t("noVerfiEmailQuestion") ||
                    "Didn't receive verification email?"}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Mobile app (small screens) - modal-like header
  return (
    <div className={styles.loginPage}>
      {isSmall && (
        <header className={styles.header}>
          <div className={styles.headerRow}>
            <div className={styles.logoCol} onClick={handleNavHome}>
              <Image
                src="/assets/img/home/logo1.png"
                alt="Chic & Shop Qatar"
                width={53}
                height={57}
                className={styles.logo}
                priority
              />
            </div>
            <div className={styles.logosCol}>
              <button
                className={styles.closeButton}
                onClick={handleNavHome}
                aria-label="Close"
              >
                <FiX size={24} />
              </button>
            </div>
          </div>
        </header>
      )}
      {!isSmall && <CustomHeader />}
      <div className={styles.content}>
        <div className={styles.contentCol}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className={styles.loginRow}>
              <div className={styles.titleCol}>
                <h6>REGISTERED CUSTOMERS</h6>
              </div>
              <div className={styles.fieldCol}>
                <label>{isSmall ? `${t("email")?.toUpperCase()} *` : "EMAIL ADDRESS *"}</label>
                <div className={styles.inputWrapper}>
                  <input
                    type="text"
                    {...register("email", {
                      required: t("emailRequired") || "Email is required",
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: t("mailInvalid") || "Invalid email address",
                      },
                    })}
                    placeholder={t("email") || "Email"}
                    className={styles.input}
                  />
                </div>
                {errors.email && (
                  <span className={styles.errorText}>
                    {errors.email.message}
                  </span>
                )}
              </div>
              <div className={styles.fieldCol}>
                <label>{isSmall ? `${t("password")?.toUpperCase()} *` : "PASSWORD *"}</label>
                <div className={styles.inputWrapper}>
                  <input
                    type={showPassword ? "text" : "password"}
                    {...register("pwd", {
                      required: t("passwordRequired") || "Password is required",
                    })}
                    placeholder={t("password") || "Password"}
                    className={styles.input}
                  />
                  <button
                    type="button"
                    className={styles.togglePassword}
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>
              <div className={styles.fieldCol}>
                <div className={styles.rememberItem}>
                  <input
                    type="checkbox"
                    id="rememberMe"
                    {...register("rememberMe")}
                    className={styles.checkbox}
                  />
                  <label htmlFor="rememberMe">Remember me</label>
                </div>
              </div>
              <div className={styles.forgotPwdCol}>
                <button
                  type="button"
                  className={styles.forgotPwdText}
                  onClick={handleResetPassword}
                >
                  Forgot My Password
                </button>
              </div>
              <div className={styles.fieldCol}>
                <button
                  type="submit"
                  className={styles.loginBtn}
                  disabled={!isValid || isSubmitting}
                >
                  {isSubmitting ? "Logging in..." : "Login"}
                </button>
              </div>
              {errorMessage && (
                <div className={styles.errorMessage}>{errorMessage}</div>
              )}
              {emailUncheckedAccess && (
                <div className={styles.errorMessage}>
                  {t("emailCheckMessage") ||
                    "Email verification required! Please check your email."}
                </div>
              )}
            </div>
          </form>
          <div className={styles.divider}></div>
          <div className={styles.registerRow}>
            <div className={styles.titleCol}>
              <h6>NEW CUSTOMERS</h6>
            </div>
            <div className={styles.fieldCol}>
              <p className={styles.textCenter}>
                Registering is easy. Just fill in the form in the next page
                and start enjoying the benefits of having your own Account!
              </p>
            </div>
            <div className={styles.fieldCol}>
              <button
                type="button"
                className={styles.registerBtn}
                onClick={handleOpenRegister}
              >
                Register
              </button>
            </div>
            <div className={styles.fieldCol}>
              <Link href="/verify-email" className={styles.linkText}>
                {t("noVerfiEmailQuestion") ||
                  "Didn't receive verification email?"}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

