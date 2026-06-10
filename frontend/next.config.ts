import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // ── Image Optimization ──
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "img.clerk.com",
      },
    ],
  },

  // ── Experimental Features ──
  experimental: {
    // Enable server actions for form handling
    serverActions: {
      bodySizeLimit: "10mb", // Allow large image uploads
    },
  },

  // ── Environment Variables Validation ──
  env: {
    ML_SERVICE_URL: process.env.ML_SERVICE_URL || "http://localhost:8000",
  },
};

export default nextConfig;
