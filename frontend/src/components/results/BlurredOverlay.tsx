"use client";

import { SignInButton } from "@clerk/nextjs";
import { motion } from "framer-motion";

export function BlurredOverlay() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="absolute inset-0 z-40 flex items-center justify-center"
    >
      {/* Frosted glass background */}
      <div className="absolute inset-0 bg-background/60 backdrop-blur-sm" />

      {/* Content card */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.4 }}
        className="relative z-10 mx-4 max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-2xl"
      >
        {/* Lock icon */}
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
          <svg
            className="h-8 w-8 text-primary"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z"
            />
          </svg>
        </div>

        <h2 className="text-xl font-bold text-card-foreground">
          Sign in to view your complete analysis
        </h2>

        <p className="mt-2 text-sm text-muted-foreground">
          Your results are ready! Sign in to unlock your detailed root cause
          analysis, personalised recovery plan, and recommended treatments.
        </p>

        <SignInButton mode="modal">
          <button className="mt-6 w-full rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:bg-primary-hover hover:shadow-xl hover:scale-[1.02] active:scale-[0.98]">
            Sign in with Google
          </button>
        </SignInButton>

        <p className="mt-3 text-xs text-muted-foreground">
          Free account. No credit card required.
        </p>
      </motion.div>
    </motion.div>
  );
}
