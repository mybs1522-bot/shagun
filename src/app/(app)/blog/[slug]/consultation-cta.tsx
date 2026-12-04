"use client";

import { CalendarCheck, Phone } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { USER } from "@/data/user";
import { ServiceDialog } from "@/features/profile/components/services/service-dialog";
import { Service } from "@/features/profile/types/services";
import { supabase } from "@/lib/supabase";

/**
 * Consultation call-to-action shown at the end of every blog post.
 * Opens the same booking dialog as the "Book Consultation" button on the homepage.
 */
export function ConsultationCta({ topic }: { topic?: string }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [service, setService] = useState<Service | null>(null);

  useEffect(() => {
    supabase
      .from("services")
      .select("*")
      .ilike("title", "%Call With Ar Shagun%")
      .order("display_order", { ascending: true })
      .limit(1)
      .single()
      .then(({ data }) => setService(data ?? null));
  }, []);

  const book = () => {
    if (service) setDialogOpen(true);
    else window.location.href = "/#services";
  };

  return (
    <>
      <aside
        aria-label="Book a consultation"
        className="not-prose my-10 overflow-hidden rounded-2xl border border-border bg-muted/40"
      >
        <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:p-7">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={USER.avatar}
            alt={USER.displayName}
            width={72}
            height={72}
            className="size-[72px] shrink-0 rounded-full object-cover ring-1 ring-border ring-offset-2 ring-offset-background"
          />
          <div className="flex-1 space-y-2">
            <p className="font-heading text-lg font-semibold leading-snug text-foreground">
              {topic
                ? `Planning your ${topic}? Talk to me before you build.`
                : "Planning your home? Talk to me before you build."}
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Book a 1-on-1 consultation call with {USER.displayName}. Share your floor plan or
              site photos, and get clear answers on layout, design and budget for your home in
              Gurugram, Delhi NCR or anywhere in India.
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-3 border-t border-border px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <CalendarCheck className="size-4" />
            Pick a slot that suits you
          </span>
          <Button size="lg" onClick={book}>
            <Phone className="animate-[ring_1.2s_ease-in-out_infinite]" />
            <span>Book Consultation</span>
          </Button>
        </div>
      </aside>

      <ServiceDialog open={dialogOpen} onClose={() => setDialogOpen(false)} service={service} />
    </>
  );
}
