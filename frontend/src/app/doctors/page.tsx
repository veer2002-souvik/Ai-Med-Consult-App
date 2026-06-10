import { db } from "@/lib/db";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

async function DoctorsList() {
  const doctors = await db.doctor.findMany({
    where: { isAvailable: true },
    orderBy: { createdAt: "desc" },
  });

  if (doctors.length === 0) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-medium text-muted-foreground">
          No doctors are available at the moment.
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Please check back later or contact support.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {doctors.map((doctor) => (
        <div
          key={doctor.id}
          className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all hover:shadow-md"
        >
          {/* Doctor Image */}
          <div className="relative aspect-square w-full bg-muted/30">
            {doctor.imageUrl ? (
              <Image
                src={doctor.imageUrl}
                alt={`Dr. ${doctor.firstName} ${doctor.lastName}`}
                fill
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-primary/5">
                <span className="text-4xl font-bold text-primary/30">
                  {doctor.firstName.charAt(0)}
                  {doctor.lastName.charAt(0)}
                </span>
              </div>
            )}
          </div>

          {/* Doctor Info */}
          <div className="flex flex-1 flex-col p-6">
            <h3 className="text-xl font-semibold">
              Dr. {doctor.firstName} {doctor.lastName}
            </h3>
            <p className="mt-1 text-sm font-medium text-primary">
              {doctor.specialization}
            </p>

            <div className="mt-4 space-y-3 flex-1">
              {doctor.bio && (
                <p className="line-clamp-3 text-sm text-muted-foreground">
                  {doctor.bio}
                </p>
              )}
              {doctor.qualifications && doctor.qualifications.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {doctor.qualifications.slice(0, 3).map((q, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground"
                    >
                      {q}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6">
              <Link
                href={`/assessment/select`}
                className="inline-flex w-full items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90"
              >
                Book Consultation
              </Link>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function DoctorsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-12 text-center">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Our Medical Experts
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Book a consultation with our experienced dermatologists and trichologists.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="flex justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        }
      >
        <DoctorsList />
      </Suspense>
    </div>
  );
}
