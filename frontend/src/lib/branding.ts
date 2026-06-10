/**
 * SATTVA DENTALS — Brand Configuration
 *
 * Central source of truth for all branding, copy, and contact info.
 * Import this in any component that references the brand name or contact details.
 */

export const BRAND = {
  // ── Company ──
  name: "SATTVA DENTALS",
  tagline: "Professional Dental & Skin Care Consultation",
  description:
    "AI-powered dental and skin consultation platform with doctor review and product recommendations.",

  // ── URLs ──
  urls: {
    home: "/",
    products: "/products",
    doctors: "/doctors",
    assessment: "/assessment/select",
    dashboard: "/dashboard",
    adminDashboard: "/admin/dashboard",
    doctorDashboard: "/doctor/dashboard",
  },

  // ── Contact ──
  contact: {
    phone: "+91 XXXXX XXXXX",
    email: "hello@sattva-dentals.com",
    address: "Bengaluru, Karnataka, India",
    hours: "Mon–Sat: 10 AM – 6 PM",
  },

  // ── Social ──
  social: {
    instagram: "https://instagram.com/sattva-dentals",
    facebook: "https://facebook.com/sattva-dentals",
    whatsapp: "https://wa.me/91XXXXX",
  },

  // ── SEO ──
  seo: {
    title: "SATTVA DENTALS | AI-Powered Dental & Skin Consultation",
    description:
      "Get instant AI assessment for acne, hair loss, dark circles, dull skin, and teeth issues. Doctor-reviewed results and product recommendations.",
    keywords:
      "dermatology, trichology, skin care, hair loss, dental, consultation, SATTVA DENTALS",
    url: "https://sattva-dentals.com",
  },
} as const;
