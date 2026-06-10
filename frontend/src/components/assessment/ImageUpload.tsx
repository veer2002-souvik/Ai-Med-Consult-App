"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";

const ACCEPTED_TYPES = ["image/jpeg", "image/png"];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

interface ImageUploadProps {
  value: File | null;
  onChange: (file: File | null) => void;
  error?: string;
}

export function ImageUpload({ value, onChange, error }: ImageUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const displayError = error || localError;

  const validateAndSetFile = useCallback(
    (file: File) => {
      setLocalError(null);

      if (!ACCEPTED_TYPES.includes(file.type)) {
        setLocalError("Only JPEG and PNG images are accepted.");
        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        setLocalError(
          `File is too large (${(file.size / 1024 / 1024).toFixed(1)}MB). Maximum size is 10MB.`
        );
        return;
      }

      // Generate preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);

      onChange(file);
    },
    [onChange]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      const file = e.dataTransfer.files?.[0];
      if (file) validateAndSetFile(file);
    },
    [validateAndSetFile]
  );

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) validateAndSetFile(file);
    },
    [validateAndSetFile]
  );

  const handleRemove = useCallback(() => {
    onChange(null);
    setPreview(null);
    setLocalError(null);
    if (inputRef.current) inputRef.current.value = "";
  }, [onChange]);

  return (
    <div className="space-y-4">
      <AnimatePresence mode="wait">
        {value && preview ? (
          /* ── Preview State ── */
          <motion.div
            key="preview"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative rounded-2xl border border-border overflow-hidden bg-card"
          >
            <div className="relative w-full aspect-[4/3]">
              <Image
                src={preview}
                alt="Uploaded preview"
                fill
                className="object-contain"
              />
            </div>
            <div className="flex items-center justify-between p-4 border-t border-border bg-muted/30">
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{value.name}</p>
                <p className="text-xs text-muted-foreground">
                  {(value.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
              <button
                type="button"
                onClick={handleRemove}
                className="px-3 py-1.5 text-sm text-error border border-error/30 rounded-lg hover:bg-error/10 transition-colors"
              >
                Remove
              </button>
            </div>
          </motion.div>
        ) : (
          /* ── Drop Zone State ── */
          <motion.div
            key="dropzone"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            className={`relative flex flex-col items-center justify-center gap-4 p-10 rounded-2xl border-2 border-dashed cursor-pointer transition-all duration-200 ${
              isDragOver
                ? "border-primary bg-primary/5 scale-[1.02]"
                : displayError
                  ? "border-error/50 bg-error/5"
                  : "border-border hover:border-primary/50 hover:bg-muted/50"
            }`}
          >
            {/* Upload Icon */}
            <div
              className={`p-4 rounded-full transition-colors ${
                isDragOver ? "bg-primary/10" : "bg-muted"
              }`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`transition-colors ${
                  isDragOver ? "text-primary" : "text-muted-foreground"
                }`}
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </div>

            <div className="text-center">
              <p className="text-sm font-medium">
                {isDragOver ? "Drop your image here" : "Drag & drop or click to browse"}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                JPEG or PNG, max 10MB
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hidden file input */}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Error message */}
      {displayError && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm text-error"
        >
          {displayError}
        </motion.p>
      )}

      {/* Tips */}
      <div className="rounded-xl bg-accent/5 border border-accent/20 p-4">
        <p className="text-xs font-semibold text-accent mb-2">
          Tips for best results
        </p>
        <ul className="text-xs text-muted-foreground space-y-1">
          <li>Use good, even lighting (natural light preferred)</li>
          <li>Take a close-up photo of the affected area</li>
          <li>Do not use any filters or edits</li>
          <li>Ensure the image is in focus and not blurry</li>
        </ul>
      </div>
    </div>
  );
}
