"use client";

import Image from "next/image";

interface ProductCardProps {
  name: string;
  description: string;
  category: string;
  price: number;
  imageUrl?: string | null;
  link?: string | null;
}

export function ProductCard({
  name,
  description,
  category,
  price,
  imageUrl,
  link,
}: ProductCardProps) {
  return (
    <div className="group relative overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-all duration-300 hover:shadow-lg hover:border-primary/30 hover:-translate-y-1">
      {/* Product image */}
      <div className="relative aspect-square overflow-hidden bg-muted">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={name}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <svg
              className="h-12 w-12 text-muted-foreground/40"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z"
              />
            </svg>
          </div>
        )}

        {/* Category tag */}
        <span className="absolute left-2 top-2 rounded-md bg-background/80 px-2 py-0.5 text-xs font-medium text-muted-foreground backdrop-blur-sm">
          {category}
        </span>
      </div>

      {/* Details */}
      <div className="p-4">
        <h4 className="font-semibold text-card-foreground line-clamp-1">
          {name}
        </h4>
        <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
          {description}
        </p>

        <div className="mt-3 flex items-center justify-between">
          <span className="text-lg font-bold text-primary">
            {"\u20B9"}{price.toLocaleString("en-IN")}
          </span>

          {link ? (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-primary-hover"
            >
              View Product
            </a>
          ) : (
            <button className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-primary-hover">
              Add to Cart
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
