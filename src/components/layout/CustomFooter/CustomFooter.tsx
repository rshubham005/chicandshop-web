/**
 * Custom Footer Component
 * Footer with sections: top icons, links, newsletter, copyright
 * Replaces Angular CustomFooterComponent
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { FiMail } from "react-icons/fi";
import { useUIStore } from "@/store/uiStore";
import styles from "./styles.module.scss";

interface NewsletterForm {
  email: string;
}

export function CustomFooter() {
  const router = useRouter();
  const { t } = useTranslation();
  const { showToast } = useUIStore();
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<NewsletterForm>();

  const [iosLink] = useState<string>(
    "https://apps.apple.com/app/chic-shop-qatar/id123456789" // TODO: Get from config
  );
  const [androidLink] = useState<string>(
    "https://play.google.com/store/apps/details?id=com.chicandshop.qatar" // TODO: Get from config
  );

  const handleLink = (category: string) => {
    router.push(`/luxury/shopping/designer/${category}`);
  };

  const subscribe = (data: NewsletterForm) => {
    // TODO: Implement newsletter subscription API call
    showToast("Thank you for subscribing to our newsletters.");
    reset();
  };

  const showDeliveryConditions = () => {
    // TODO: Open delivery conditions modal when created
    router.push("/luxury/shop/shipping-returns");
  };

  const showResellFaqs = () => {
    router.push("/luxury/shop/resell");
  };

  const showSustainability = () => {
    // TODO: Implement sustainability page/modal
  };

  const showCheckoutFaqs = () => {
    // TODO: Implement checkout FAQs
  };

  const showTerms = () => {
    // TODO: Open terms modal/page
    router.push("/luxury/shop/terms");
  };

  const showPrivacy = () => {
    // TODO: Open privacy policy modal/page
    router.push("/luxury/shop/privacy");
  };

  return (
    <footer className={styles.footer}>
      <div className={styles.footerGrid}>
        {/* Top Section - Icons */}
        <div className={styles.markRow}>
          <div className={styles.markCol}>
            <button className={styles.markItem} onClick={showDeliveryConditions}>
              <div className={styles.iconWrapper}>
                <span className={`${styles.icon} ${styles.airplaneIcon}`}>✈️</span>
              </div>
              <span className={styles.markText}>
                Get your item within <span>guaranteed delivery time.</span>
              </span>
            </button>
          </div>
          <div className={styles.markCol}>
            <button className={styles.markItem} onClick={showResellFaqs}>
              <div className={styles.iconWrapper}>
                <span className={`${styles.icon} ${styles.reloadIcon}`}>🔄</span>
              </div>
              <span className={styles.markText}>
                Give your luxury a second life, <span>Resell with us.</span>
              </span>
            </button>
          </div>
          <div className={styles.markCol}>
            <button className={styles.markItem} onClick={showSustainability}>
              <div className={styles.iconWrapper}>
                <span className={`${styles.icon} ${styles.warrantyIcon}`}>🛡️</span>
              </div>
              <span className={styles.markText}>
                <span>More</span> about sustainability at Chic & Shop Qatar
              </span>
            </button>
          </div>
          <div className={styles.markCol}>
            <button className={styles.markItem} onClick={showCheckoutFaqs}>
              <div className={styles.iconWrapper}>
                <span className={styles.icon}>🛡️</span>
              </div>
              <span className={styles.markText}>
                <span>100% </span>Safe Secure Checkout.
              </span>
            </button>
          </div>
        </div>

        {/* Links Section */}
        <div className={styles.linksRow}>
          {/* Logo Column */}
          <div className={styles.logoCol}>
            <Image
              src="/assets/img/home/logo1.png"
              alt="Chic & Shop Qatar"
              width={100}
              height={100}
              className={styles.logo}
              priority
            />
            <p className={styles.email}>contact@chicandshopqatar.com</p>
            <div className={styles.socialLinks}>
              <a
                href="https://facebook.com/chicandshopqatarofficial"
                target="_blank"
                rel="noopener noreferrer"
                className={`${styles.socialLink} ${styles.fbLink}`}
              >
                <img
                  src="/assets/icon/logo-facebook.svg"
                  alt="Facebook"
                  width={30}
                  height={30}
                />
              </a>
              <a
                href="https://instagram.com/chicandshopqatarofficial"
                target="_blank"
                rel="noopener noreferrer"
                className={`${styles.socialLink} ${styles.instagramLink}`}
              >
                <img
                  src="/assets/icon/logo-instagram.svg"
                  alt="Instagram"
                  width={30}
                  height={30}
                />
              </a>
              <a
                href="https://pinterest.com/chicandshopqatar"
                target="_blank"
                rel="noopener noreferrer"
                className={`${styles.socialLink} ${styles.youtubeLink}`}
              >
                <img
                  src="/assets/icon/logo-pinterest.svg"
                  alt="Pinterest"
                  width={30}
                  height={30}
                />
              </a>
            </div>
          </div>

          {/* Shop Links Column */}
          <div className={styles.shopCol}>
            <button onClick={() => handleLink("clothes")}>SHOP CLOTHES</button>
            <button onClick={() => handleLink("watches")}>SHOP WATCHES</button>
            <button onClick={() => handleLink("handbags")}>SHOP HANDBAGS</button>
            <button onClick={() => handleLink("jewellery")}>SHOP JEWELLERY</button>
            <button onClick={() => handleLink("shoes")}>SHOP SHOES</button>
          </div>

          {/* Info Links Column */}
          <div className={styles.infoCol}>
            <Link href="mailto:contact@chicandshopqatar.com">CONTACT US</Link>
            <Link href="/luxury/shop/about">ABOUT US</Link>
            <div className={styles.appDownload}>
              <p>DOWNLOAD THE APP</p>
              <div className={styles.appButtons}>
                <a
                  href={iosLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.appButton}
                >
                  <img
                    src="/assets/img/app_store.png"
                    alt="App Store"
                    width={135}
                    height={40}
                  />
                </a>
                <a
                  href={androidLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${styles.appButton} ${styles.googleButton}`}
                >
                  <img
                    src="/assets/img/google_play.png"
                    alt="Google Play"
                    width={135}
                    height={40}
                  />
                </a>
              </div>
            </div>
          </div>

          {/* Newsletter Column */}
          <div className={styles.newsletterCol}>
            <Link href="/luxury/shop/faqs">FAQS</Link>
            <button onClick={showDeliveryConditions}>SHIPPING & RETURNS</button>
            <Link href="/luxury/how-to-resell">HOW TO RESELL</Link>
            <form onSubmit={handleSubmit(subscribe)} className={styles.newsletterForm}>
              <label className={styles.newsletterLabel}>SIGN UP FOR NEWSLETTER</label>
              <div className={styles.newsletterItem}>
                <input
                  type="email"
                  placeholder="Enter your email address"
                  className={styles.newsletterInput}
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Invalid email address",
                    },
                  })}
                />
                <button type="submit" className={styles.newsletterButton}>
                  <FiMail size={20} />
                </button>
              </div>
              {errors.email && (
                <span className={styles.errorText}>{errors.email.message}</span>
              )}
            </form>
          </div>
        </div>

        {/* Bottom Section - Copyright */}
        <div className={styles.rightsReservedRow}>
          <button className={styles.borderText} onClick={showTerms}>
            Terms & Conditions
          </button>
          <button className={styles.borderText} onClick={showPrivacy}>
            Privacy Policy
          </button>
          <span>© 2021 Chic and Shop Trading</span>
        </div>
      </div>
    </footer>
  );
}

