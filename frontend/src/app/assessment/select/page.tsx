"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { PROBLEMS } from "@/lib/constants";

export default function AssessmentSelectPage() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 },
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-6 py-12">
      <motion.div 
        className="text-center max-w-2xl mx-auto mb-12"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl md:text-4xl font-bold mb-4">What's your concern?</h1>
        <p className="text-muted-foreground text-lg">
          Select the issue you'd like us to analyze so we can route you to the correct AI model.
        </p>
      </motion.div>

      <motion.div 
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 w-full max-w-6xl mx-auto"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {PROBLEMS.map((problem) => (
          <motion.div key={problem.id} variants={itemVariants}>
            <Link
              href={`/assessment/form?problem=${problem.id.toUpperCase()}`}
              className={`block h-full group relative rounded-2xl border ${problem.borderColor} bg-gradient-to-b ${problem.color} p-6 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 hover:border-primary/50`}
            >
              <div className="flex flex-col items-center text-center gap-4">
                <div className="p-3 bg-background/50 rounded-full group-hover:scale-110 transition-transform duration-300">
                  <Image
                    src={problem.icon}
                    alt={problem.name}
                    width={64}
                    height={64}
                    className="flex-shrink-0"
                  />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2 group-hover:text-primary transition-colors">
                    {problem.name}
                  </h3>
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {problem.description}
                  </p>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
