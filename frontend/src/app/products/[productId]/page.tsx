"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";

interface Product {
  id: string;
  problemType: string;
  severity: string;
  productName: string;
  productType: string;
  description: string;
  price: number;
  imageUrl: string | null;
  link: string | null;
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const { productId } = use(params);
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/products/${productId}`);
        const json = await res.json();
        if (json.success) {
          setProduct(json.data.product);
          setRelated(json.data.related || []);
        } else {
          setError(json.error || "Product not found.");
        }
      } catch {
        setError("Failed to load product.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [productId]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-6">
        <div className="text-center">
          <h2 className="text-lg font-semibold">{error || "Product not found"}</h2>
          <Link href="/products" className="mt-4 inline-block rounded-lg bg-primary px-4 py-2 text-sm text-white hover:bg-primary-hover">
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  const PROBLEM_LABELS: Record<string, string> = {
    ACNE: "Acne Care",
    HAIR_FALL: "Hair Fall",
    DARK_CIRCLES: "Dark Circles",
    DULL_FACE: "Skin Brightening",
    YELLOW_TEETH: "Teeth Whitening",
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-10">
      {/* Breadcrumb */}
      <nav className="mb-8 flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/products" className="hover:text-foreground transition-colors">Products</Link>
        <span>/</span>
        <span className="text-foreground font-medium">{product.productName}</span>
      </nav>

      <motion.div
        className="grid grid-cols-1 lg:grid-cols-2 gap-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Image */}
        <div className="relative aspect-square overflow-hidden rounded-2xl border border-border bg-muted">
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.productName}
              fill
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <svg className="h-20 w-20 text-muted-foreground/20" fill="none" viewBox="0 0 24 24" strokeWidth={0.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" />
              </svg>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              {product.productType}
            </span>
            <span className="rounded-full bg-secondary/10 px-3 py-1 text-xs font-semibold text-secondary">
              {PROBLEM_LABELS[product.problemType] || product.problemType}
            </span>
          </div>

          <h1 className="text-2xl font-bold sm:text-3xl">{product.productName}</h1>

          <p className="mt-4 text-muted-foreground leading-relaxed">
            {product.description}
          </p>

          <div className="mt-6 text-3xl font-bold text-primary">
            ₹{product.price.toLocaleString("en-IN")}
          </div>

          {/* Mock rating */}
          <div className="mt-4 flex items-center gap-2">
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }).map((_, j) => (
                <svg
                  key={j}
                  className={`h-4 w-4 ${j < 4 ? "text-yellow-400" : "text-muted-foreground/20"}`}
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <span className="text-sm text-muted-foreground">4.0 (12 reviews)</span>
          </div>

          {/* Actions */}
          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <button className="flex-1 rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-white shadow hover:bg-primary-hover transition-colors">
              Add to Cart
            </button>
            {product.link && (
              <a
                href={product.link}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 rounded-xl border border-border px-6 py-3.5 text-sm font-semibold text-foreground text-center hover:bg-muted transition-colors"
              >
                Buy from Store
              </a>
            )}
          </div>

          <p className="mt-6 rounded-lg bg-muted/50 p-4 text-xs text-muted-foreground">
            🏥 This product is recommended by our specialists for {PROBLEM_LABELS[product.problemType]?.toLowerCase() || "your"} concerns. Always consult with a doctor before starting a new treatment.
          </p>
        </div>
      </motion.div>

      {/* Related Products */}
      {related.length > 0 && (
        <div className="mt-16">
          <h2 className="text-xl font-bold mb-6">Related Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {related.map((rp) => (
              <Link key={rp.id} href={`/products/${rp.id}`} className="block group">
                <div className="overflow-hidden rounded-xl border border-border bg-card transition-all hover:shadow-md hover:-translate-y-1">
                  <div className="relative aspect-square overflow-hidden bg-muted">
                    {rp.imageUrl ? (
                      <Image src={rp.imageUrl} alt={rp.productName} fill className="object-cover transition-transform group-hover:scale-105" />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <svg className="h-10 w-10 text-muted-foreground/20" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" />
                        </svg>
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold line-clamp-1">{rp.productName}</h3>
                    <p className="mt-1 text-sm text-muted-foreground line-clamp-1">{rp.description}</p>
                    <p className="mt-2 font-bold text-primary">₹{rp.price.toLocaleString("en-IN")}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
