"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { PROBLEMS } from "@/lib/constants";
import { BRAND } from "@/lib/branding";

export default function HomePage() {
  const stagger = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };
  const fadeUp = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 },
  };

  return (
    <div className="flex flex-col flex-1">
      {/* ═══════ HERO ═══════ */}
      <section className="relative overflow-hidden px-6 py-24 sm:py-32 lg:px-8 bg-gradient-to-b from-primary/5 via-secondary/5 to-background">
        <motion.div
          className="mx-auto max-w-4xl text-center"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-flex items-center rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-6">
            🏥 Trusted by 500+ patients
          </span>
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent pb-2">
            Professional Dental &amp; Skin Consultation at Your Fingertips
          </h1>
          <p className="mt-6 text-lg leading-8 text-muted-foreground max-w-2xl mx-auto">
            Get instant AI assessment from your home. Doctor-reviewed results with personalised
            treatment plans and curated product recommendations — powered by {BRAND.name}.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/assessment/select"
              className="rounded-xl bg-primary px-8 py-4 text-base font-semibold text-white shadow-sm hover:bg-primary-hover transition-all duration-200 hover:shadow-lg hover:-translate-y-1"
            >
              Start Your Assessment
            </Link>
            <Link
              href="/products"
              className="rounded-xl border border-border px-8 py-4 text-base font-semibold text-foreground hover:bg-muted transition-all duration-200"
            >
              Browse Products
            </Link>
          </div>
        </motion.div>
      </section>

      {/* ═══════ WHAT WE ANALYZE ═══════ */}
      <section id="features" className="px-6 py-16 lg:px-8 bg-background">
        <div className="mx-auto max-w-5xl">
          <motion.h2
            className="text-3xl font-bold text-center mb-4"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            What We Analyze
          </motion.h2>
          <p className="text-center text-muted-foreground mb-12 max-w-xl mx-auto">
            Our AI models are trained on thousands of clinical images to detect and classify common dental and skin concerns.
          </p>
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
          >
            {PROBLEMS.map((problem) => (
              <motion.div
                key={problem.id}
                variants={fadeUp}
                className={`relative rounded-2xl border ${problem.borderColor} bg-gradient-to-br ${problem.color} p-6 transition-all duration-300 hover:shadow-md hover:-translate-y-1 cursor-pointer`}
              >
                <Link href={`/assessment/${problem.id}`} className="block">
                  <h3 className="font-semibold text-lg">{problem.name}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {problem.description}
                  </p>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ═══════ HOW IT WORKS ═══════ */}
      <section className="px-6 py-20 lg:px-8 bg-muted/30 border-t border-border">
        <div className="mx-auto max-w-5xl text-center">
          <motion.h2
            className="text-3xl font-bold mb-16"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            How It Works
          </motion.h2>
          <motion.div
            className="grid grid-cols-1 md:grid-cols-4 gap-8"
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {[
              { step: "1", title: "Select", desc: "Choose your concern", icon: "🎯" },
              { step: "2", title: "Upload", desc: "Take a clear photo", icon: "📸" },
              { step: "3", title: "Analyze", desc: "AI processes your image", icon: "🤖" },
              { step: "4", title: "Results", desc: "Get doctor-reviewed insights", icon: "📋" },
            ].map((item) => (
              <motion.div key={item.step} variants={fadeUp} className="flex flex-col items-center">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center text-2xl mb-6 shadow-inner ring-1 ring-primary/20">
                  {item.icon}
                </div>
                <h3 className="font-semibold text-lg">{item.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ═══════ MEET OUR SPECIALISTS ═══════ */}
      <section className="px-6 py-20 lg:px-8 bg-background border-t border-border">
        <div className="mx-auto max-w-5xl">
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl font-bold">Meet Our Specialists</h2>
            <p className="mt-3 text-muted-foreground">
              Experienced dermatologists and trichologists behind {BRAND.name}
            </p>
          </motion.div>
          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {[
              {
                name: "Dr. Priya Sharma",
                role: "Dermatologist",
                exp: "15 years experience",
                bio: "Specialist in acne management, pigmentation, and anti-ageing treatments.",
              },
              {
                name: "Dr. Arjun Mehta",
                role: "Trichologist",
                exp: "12 years experience",
                bio: "Expert in hair loss diagnosis, PRP therapy, and scalp conditions.",
              },
              {
                name: "Dr. Neha Kapoor",
                role: "Cosmetic Dentist",
                exp: "10 years experience",
                bio: "Specialist in teeth whitening, smile design, and dental aesthetics.",
              },
            ].map((doc, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                className="rounded-2xl border border-border bg-card p-6 text-center transition-all hover:shadow-md hover:-translate-y-1"
              >
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-secondary/10 text-xl font-bold text-secondary mb-4">
                  {doc.name.split(" ").map((n) => n[0]).join("")}
                </div>
                <h3 className="font-semibold text-lg">{doc.name}</h3>
                <p className="text-sm text-primary font-medium">{doc.role}</p>
                <p className="text-xs text-muted-foreground mt-1">{doc.exp}</p>
                <p className="text-sm text-muted-foreground mt-3">{doc.bio}</p>
              </motion.div>
            ))}
          </motion.div>
          <div className="text-center mt-10">
            <Link
              href="/doctors"
              className="inline-flex items-center gap-2 rounded-xl bg-secondary px-6 py-3 text-sm font-semibold text-white shadow hover:bg-secondary/90 transition-colors"
            >
              View All Doctors &amp; Book Appointment
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════ TESTIMONIALS ═══════ */}
      <section className="px-6 py-20 lg:px-8 bg-muted/30 border-t border-border">
        <div className="mx-auto max-w-5xl">
          <motion.h2
            className="text-3xl font-bold text-center mb-12"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            What Our Patients Say
          </motion.h2>
          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {[
              {
                name: "Ananya R.",
                text: "The AI analysis was spot-on. I received my results in minutes and the treatment plan worked wonders for my acne. Highly recommend!",
                rating: 5,
              },
              {
                name: "Rahul K.",
                text: "I was sceptical about online consultations, but the doctor review gave me confidence. My hair loss treatment started immediately after.",
                rating: 5,
              },
              {
                name: "Meera S.",
                text: "The teeth whitening assessment was so convenient. No more guessing — I got a professional plan from home. Love SATTVA DENTALS!",
                rating: 4,
              },
            ].map((t, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                className="rounded-2xl border border-border bg-card p-6 transition-all hover:shadow-md"
              >
                <div className="flex gap-1 mb-3">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <svg
                      key={j}
                      className={`h-4 w-4 ${j < t.rating ? "text-yellow-400" : "text-muted-foreground/20"}`}
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-sm text-muted-foreground italic leading-relaxed">
                  &ldquo;{t.text}&rdquo;
                </p>
                <p className="mt-4 text-sm font-semibold text-card-foreground">
                  — {t.name}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ═══════ CTA BANNER ═══════ */}
      <section className="px-6 py-16 lg:px-8 bg-gradient-to-r from-primary to-secondary text-white">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold">Ready to Get Started?</h2>
          <p className="mt-3 text-white/80">
            Take your free AI-powered assessment today and get personalised recommendations.
          </p>
          <Link
            href="/assessment/select"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-8 py-4 text-base font-semibold text-primary shadow-lg hover:bg-white/90 transition-all hover:-translate-y-1"
          >
            Start Your Free Assessment
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
            </svg>
          </Link>
        </div>
      </section>
    </div>
  );
}
