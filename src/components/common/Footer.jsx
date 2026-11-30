"use client";

import { useGSAP } from '@gsap/react';
import React, { useRef } from 'react';
import Lottie from './LazyLottie';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import Image from 'next/image';
import { openConsentPreferences } from '@zcom/storefront-kit/core';
import NewsletterForm from './NewsletterForm';
gsap.registerPlugin(ScrollTrigger)

// SF-17: animations are fetched from /public on demand, not bundled.
const SecureLock = "/icons/animationJson/SecureLock.json";
const Crafting = "/icons/animationJson/crafting.json";
const FreeShipping = "/icons/animationJson/FreeShipping.json";
const ChatSupport = "/icons/animationJson/ChatSupport.json";
const StretchArrow = "/icons/animationJson/StretchArrow.json";



export const featureData = [
  {
    id: 1,
    title: "Customisation Available",
    href: "",
    animationData: Crafting,
    img: "/icons/lock.svg",
    desc: "Bespoke jewellery crafted to your vision, from design to final detail.",
  },
  {
    id: 2,
    title: "Free Shipping",
    href: "/policies/shipping-policy",
    img: "/icons/shipping.svg",
    animationData: FreeShipping,
    desc: "Enjoy seamless, complimentary delivery across India on all orders.",
  },
  {
    title: "50+ years of industry experience",
    id: 3,
    href: "",
    img: "/icons/store.svg",
    animationData: SecureLock,
    desc: "Over 50 years of master craftsmanship shaping fine jewellery.",
  },
  {
    id: 4,
    title: "Dedicated Customer Service",
    href: "https://wa.me/+919137159898",
    img: "/icons/chat.svg",
    animationData: ChatSupport,
    desc: "Our friendly support team is always ready to help you with orders, queries, and guidance.",
  },
];


const footerLinksData = [
  {
    title: "Navigation",
    links: [
      { label: "Home", href: "/" },
      // { label: "About ", href: "/about" },
      { label: "Contact", href: "/pages/contact" },
    ],
  },
  {
    title: "Category",
    links: [
      { label: "All", href: "/collections/all" },
      { label: "Rings", href: "/rings" },
      { label: "Earrings", href: "/earings" },
      { label: "Bracelet", href: "/bracelets" },
      { label: "Necklace", href: "/necklaces" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Privacy Policy", href: "/policies/privacy-policy" },
      { label: "Shipping & Returns", href: "/policies/shipping-policy" },
      { label: "Terms & Conditions", href: "/policies/terms-of-service" },
      // PRD-014 FR-1.9: reopens the consent banner (utils/consent.js).
      { label: "Cookie preferences", action: "consent" },
    ],
  },
  {
    title: "Contact Us",
    links: [
      { label: "Instagram", href: "https://www.instagram.com/nahara.jewellery/?igsh=MXgwcmQ2ODhnaTR3ag%3D%3D#", target: "_blank" },
      { label: "WhatsApp", href: "https://wa.me/+919137159898", target: "_blank" },
      { label: "hello@nahara.co.in", href: "mailto:hello@nahara.co.in", target: "_blank" },
    ],
  },
];


const FeatureCard = ({ item }) => {
  const mainRef = useRef(null);
  const arrowRef = useRef(null);

  return (
    <Link
      scroll={false}
      href={item.href}
      onMouseEnter={() => {
        mainRef.current?.goToAndPlay(0, true);
        arrowRef.current?.goToAndPlay(0, true);
      }}
      className="footer_classname_featureCard"
    >
      {item?.id === 1 ? (
        <div className="featured_icon_custom">
          <Lottie
            lottieRef={mainRef}
            src={item?.animationData}
            autoplay={false}
            loop={false}
            onDOMLoaded={() => {
              mainRef.current?.goToAndPlay(0, true);
            }}
          />
        </div>
      ) : (
        <div className="featured_icon">
          <Lottie
            lottieRef={mainRef}
            src={item?.animationData}
            autoplay={false}
            loop={false}
          />
        </div>
      )}

      <p className="footer_classname_featureTitle bold text-sm uppercase">
        {item.title}
      </p>

      <p className="footer_classname_featureDesc text-sm">
        {item.desc}
      </p>

      <div className="featured_icon">
        <Lottie
          lottieRef={arrowRef}
          src={StretchArrow}
          autoplay={false}
          loop={false}
        />
      </div>
    </Link>
  );
};

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <div className="footer_classname_wrapper">
      <div className="footer_classname_container">
        <div className="footer_classname_features">
          {featureData.map((item, i) => (
            <FeatureCard key={i} item={item} />
          ))}
        </div>
        <div className="footer_below">

          {/* Footer Links Section */}
          <div className="footer_classname_linksGrid">

            {/* ABOUT TEXT — stays static */}
            <div className="footer_classname_about">
              <Link scroll={false} href="/" aria-label="Nahara home">
                <Image height={40} width={40} className="footer_logo" src="/logo.svg" alt="" />
              </Link>
              <p className=" footer_about text-base thin">
                Nahara brings a bold, playful edge to modern jewellery. Designed and crafted in-house, each piece blends inventive ideas with refined details, creating a fresh kind of elegance spirited, stylish, and made to stand out.
              </p>
              {/* PRD-014 FR-2.8 (UX-29) */}
              <NewsletterForm />
            </div>

            {/* DYNAMIC COLUMNS */}
            {footerLinksData.map((col, index) => (
              <div className="footer_classname_column" key={index}>
                <p className="footer_classname_heading text-lg uppercase">{col.title}</p>

                <div className="footer_links_column">
                  {col.links.map((item, idx) => (
                    item.action === "consent" ? (
                      <button
                        key={idx}
                        type="button"
                        className="footer_consent_btn"
                        onClick={openConsentPreferences}
                      >
                        <span className="text-base thin">{item.label}</span>
                      </button>
                    ) : (
                      <Link prefetch key={idx} href={item.href} scroll={false} target={item.target}>
                        <p className="text-base thin">{item.label}</p>
                      </Link>
                    )
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Footer Bottom Section */}
          <div className="footer_classname_bottom">
            <Link scroll={false} href="/" aria-label="Nahara home">
              <Image height={40} width={40} className="footer_logo" src="/logo.svg" alt="" />
            </Link>
            <div className="uppercase text-xs copyright_txt">
              <p>© {currentYear} Nahara. All rights reserved.</p>
            </div>
            <div className="uppercase text-xs copyright_txt">
              <p>
                Developed by &nbsp;
                <Link href="https://www.zerrorstudios.com/" target="_blank">Zerror Studios</Link>
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Footer;
