/**
 * MedConsult v2 — Database Seed
 *
 * Seeds the ProductRecommendation table with mock product data
 * for all 5 problem types across severity levels.
 *
 * Run: npx prisma db seed
 */

import { config } from "dotenv";
config({ path: ".env.local" });

import { PrismaClient, ProblemType } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });


const products = [
  // ── ACNE ─────────────────────────────────────
  {
    problemType: ProblemType.ACNE,
    severity: "mild",
    name: "CeraVe Acne Foaming Cleanser",
    description: "Gentle foaming cleanser with 4% benzoyl peroxide to treat and prevent acne.",
    category: "Cleanser",
    priority: 1,
  },
  {
    problemType: ProblemType.ACNE,
    severity: "mild",
    name: "La Roche-Posay Effaclar Duo",
    description: "Dual-action acne treatment with salicylic acid and niacinamide.",
    category: "Treatment",
    priority: 2,
  },
  {
    problemType: ProblemType.ACNE,
    severity: "moderate",
    name: "Differin Adapalene Gel 0.1%",
    description: "Prescription-strength retinoid for persistent acne. Clears and prevents breakouts.",
    category: "Treatment",
    priority: 1,
  },
  {
    problemType: ProblemType.ACNE,
    severity: "moderate",
    name: "Paula's Choice 2% BHA Exfoliant",
    description: "Leave-on salicylic acid exfoliant to unclog pores and smooth skin texture.",
    category: "Exfoliant",
    priority: 2,
  },
  {
    problemType: ProblemType.ACNE,
    severity: "severe",
    name: "Consult Dermatologist — Isotretinoin",
    description: "Severe acne may require prescription isotretinoin. Please consult a dermatologist.",
    category: "Prescription",
    priority: 1,
  },
  {
    problemType: ProblemType.ACNE,
    severity: "severe",
    name: "Neutrogena Rapid Clear Spot Gel",
    description: "Maximum-strength benzoyl peroxide spot treatment for stubborn breakouts.",
    category: "Spot Treatment",
    priority: 2,
  },

  // ── HAIR FALL ────────────────────────────────
  {
    problemType: ProblemType.HAIR_FALL,
    severity: "stage1",
    name: "Biotin Supplements (5000mcg)",
    description: "Daily biotin to support hair growth and strengthen follicles.",
    category: "Supplement",
    priority: 1,
  },
  {
    problemType: ProblemType.HAIR_FALL,
    severity: "stage1",
    name: "Rosemary Oil Scalp Treatment",
    description: "Clinically studied to promote hair growth comparable to minoxidil.",
    category: "Oil",
    priority: 2,
  },
  {
    problemType: ProblemType.HAIR_FALL,
    severity: "stage2",
    name: "Complete Blood Panel Test",
    description: "Check iron, vitamin D, thyroid, and hormonal levels to identify underlying causes.",
    category: "Diagnostic",
    priority: 1,
  },
  {
    problemType: ProblemType.HAIR_FALL,
    severity: "stage2",
    name: "Minoxidil 5% Solution",
    description: "FDA-approved topical treatment to stimulate hair regrowth.",
    category: "Treatment",
    priority: 2,
  },
  {
    problemType: ProblemType.HAIR_FALL,
    severity: "stage3",
    name: "Finasteride (Prescription)",
    description: "DHT blocker for male pattern baldness. Requires doctor consultation.",
    category: "Prescription",
    priority: 1,
  },
  {
    problemType: ProblemType.HAIR_FALL,
    severity: "stage4",
    name: "PRP (Platelet-Rich Plasma) Therapy",
    description: "In-clinic procedure injecting growth factors to stimulate dormant follicles.",
    category: "Procedure",
    priority: 1,
  },
  {
    problemType: ProblemType.HAIR_FALL,
    severity: "stage5",
    name: "Hair Transplant Consultation",
    description: "Advanced hair loss may benefit from FUE/FUT transplant. Consult a specialist.",
    category: "Surgery",
    priority: 1,
  },

  // ── DARK CIRCLES ─────────────────────────────
  {
    problemType: ProblemType.DARK_CIRCLES,
    severity: "mild",
    name: "The Ordinary Caffeine Solution 5%",
    description: "Lightweight serum targeting puffiness and dark circles under eyes.",
    category: "Eye Serum",
    priority: 1,
  },
  {
    problemType: ProblemType.DARK_CIRCLES,
    severity: "mild",
    name: "CeraVe Eye Repair Cream",
    description: "Ceramide-rich eye cream to hydrate and brighten under-eye area.",
    category: "Eye Cream",
    priority: 2,
  },
  {
    problemType: ProblemType.DARK_CIRCLES,
    severity: "moderate",
    name: "Vitamin K + Retinol Eye Cream",
    description: "Strengthens capillaries and boosts collagen to reduce pigmentation.",
    category: "Eye Cream",
    priority: 1,
  },
  {
    problemType: ProblemType.DARK_CIRCLES,
    severity: "moderate",
    name: "Iron & Vitamin B12 Supplements",
    description: "Address nutritional deficiencies that contribute to under-eye darkness.",
    category: "Supplement",
    priority: 2,
  },
  {
    problemType: ProblemType.DARK_CIRCLES,
    severity: "severe",
    name: "Chemical Peel (Under-Eye)",
    description: "In-clinic glycolic or lactic acid peel to reduce deep pigmentation.",
    category: "Procedure",
    priority: 1,
  },
  {
    problemType: ProblemType.DARK_CIRCLES,
    severity: "severe",
    name: "Dermal Filler Consultation",
    description: "Hyaluronic acid fillers to address hollowness under eyes. Consult a dermatologist.",
    category: "Procedure",
    priority: 2,
  },

  // ── DULL FACE ────────────────────────────────
  {
    problemType: ProblemType.DULL_FACE,
    severity: "mild",
    name: "Vitamin C Serum (15-20%)",
    description: "Powerful antioxidant to brighten skin tone and even out complexion.",
    category: "Serum",
    priority: 1,
  },
  {
    problemType: ProblemType.DULL_FACE,
    severity: "mild",
    name: "Gentle AHA Exfoliating Toner",
    description: "Glycolic acid toner to remove dead skin and reveal radiant skin underneath.",
    category: "Exfoliant",
    priority: 2,
  },
  {
    problemType: ProblemType.DULL_FACE,
    severity: "moderate",
    name: "Niacinamide 10% + Zinc 1%",
    description: "Reduces dullness, minimizes pores, and strengthens the skin barrier.",
    category: "Serum",
    priority: 1,
  },
  {
    problemType: ProblemType.DULL_FACE,
    severity: "moderate",
    name: "Hydrating Sheet Mask Pack",
    description: "Hyaluronic acid-infused masks for instant plumping and glow.",
    category: "Mask",
    priority: 2,
  },
  {
    problemType: ProblemType.DULL_FACE,
    severity: "severe",
    name: "Professional Microdermabrasion",
    description: "In-clinic exfoliation treatment for persistent dullness and texture issues.",
    category: "Procedure",
    priority: 1,
  },

  // ── YELLOW TEETH ─────────────────────────────
  {
    problemType: ProblemType.YELLOW_TEETH,
    severity: "mild",
    name: "Whitening Toothpaste (Sensodyne)",
    description: "Daily toothpaste with hydrogen peroxide for gradual whitening.",
    category: "Oral Care",
    priority: 1,
  },
  {
    problemType: ProblemType.YELLOW_TEETH,
    severity: "mild",
    name: "Activated Charcoal Powder",
    description: "Natural teeth whitening powder for surface stain removal.",
    category: "Oral Care",
    priority: 2,
  },
  {
    problemType: ProblemType.YELLOW_TEETH,
    severity: "moderate",
    name: "At-Home Whitening Strips",
    description: "Crest 3D White strips for noticeably whiter teeth in 14 days.",
    category: "Whitening Kit",
    priority: 1,
  },
  {
    problemType: ProblemType.YELLOW_TEETH,
    severity: "moderate",
    name: "Oil Pulling (Coconut Oil)",
    description: "Traditional Ayurvedic practice to reduce stains and improve oral health.",
    category: "Natural Remedy",
    priority: 2,
  },
  {
    problemType: ProblemType.YELLOW_TEETH,
    severity: "severe",
    name: "Professional Teeth Whitening",
    description: "In-office bleaching treatment for deep discoloration. Consult your dentist.",
    category: "Dental Procedure",
    priority: 1,
  },
  {
    problemType: ProblemType.YELLOW_TEETH,
    severity: "severe",
    name: "Dental Veneers Consultation",
    description: "Porcelain veneers for permanent whitening. Requires dental consultation.",
    category: "Dental Procedure",
    priority: 2,
  },
];

async function main() {
  console.log("🌱 Seeding product recommendations...\n");

  // Clear existing products
  await prisma.productRecommendation.deleteMany();

  // Insert all products
  for (const product of products) {
    await prisma.productRecommendation.create({ data: product });
  }

  console.log(`✅ Seeded ${products.length} product recommendations.`);
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
