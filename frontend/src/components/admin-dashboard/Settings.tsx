"use client";

import { useState } from "react";

export function Settings() {
  const [bio, setBio] = useState("");
  const [fee, setFee] = useState("500");
  const [saved, setSaved] = useState(false);

  function handleSave() {
    // TODO: Save to API
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-foreground mb-6">Settings</h2>

      <div className="max-w-xl space-y-6">
        {/* Bio */}
        <div>
          <label className="block text-sm font-medium text-card-foreground mb-1.5">
            Professional Bio
          </label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Write a brief professional bio..."
            rows={4}
            className="w-full rounded-lg border border-border bg-background p-3 text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        {/* Consultation Fee */}
        <div>
          <label className="block text-sm font-medium text-card-foreground mb-1.5">
            Consultation Fee ({"\u20B9"} INR)
          </label>
          <input
            type="number"
            value={fee}
            onChange={(e) => setFee(e.target.value)}
            className="w-full rounded-lg border border-border bg-background p-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        {/* Availability */}
        <div>
          <label className="block text-sm font-medium text-card-foreground mb-1.5">
            Availability
          </label>
          <div className="grid grid-cols-7 gap-2">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
              <button
                key={day}
                className="rounded-lg border border-border bg-card py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary hover:border-primary/30"
              >
                {day}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleSave}
          className="rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
        >
          {saved ? "Saved!" : "Save Settings"}
        </button>
      </div>
    </div>
  );
}
