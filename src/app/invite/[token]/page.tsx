"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { createClientComponentClient } from "@/lib/supabase/client";
import { RSVPForm } from "@/components/rsvp-form";
import { Button } from "@/components/ui/button";

// Mark this page as dynamic to prevent pre-rendering
export const dynamic = "force-dynamic";

export default function InvitePage() {
  const params = useParams();
  const router = useRouter();
  const token = params.token as string;
  const [guestName, setGuestName] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClientComponentClient();

  useEffect(() => {
    async function fetchGuestData() {
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        // Find guest by invite token
        const { data: guest, error } = await supabase
          .from("guests")
          .select("full_name, opened_at")
          .eq("invite_token", token)
          .single();

        if (error || !guest) {
          console.error("Guest not found:", error);
          setIsLoading(false);
          return;
        }

        // Set guest name if found
        if (guest.full_name) {
          setGuestName(guest.full_name);
        }

        // Track invite open if not already opened
        if (!guest.opened_at) {
          await supabase
            .from("guests")
            .update({ opened_at: new Date().toISOString() })
            .eq("invite_token", token);
        }
      } catch (error) {
        console.error("Error fetching guest data:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchGuestData();
  }, [token, supabase]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-muted">Loading your invitation...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <section className="relative flex min-h-screen flex-col items-center justify-center px-6 py-24">
        {/* Subtle background decoration */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-accent/20 via-transparent to-transparent blur-3xl" />
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
          className="w-full max-w-2xl space-y-12 text-center"
        >
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6"
          >
            <div className="flex flex-col items-center">
              <div className="flex w-full items-center">
                <span className="h-px flex-1 bg-border" />
                <span className="shrink-0 px-4 text-center font-serif text-5xl font-light leading-tight text-foreground md:text-6xl lg:text-7xl">
                  {guestName ? (
                    <>
                      Hello,
                      <br />
                      {guestName}!
                    </>
                  ) : (
                    "You&apos;re Invited"
                  )}
                </span>
                <span className="h-px flex-1 bg-border" />
              </div>
            </div>
            <p className="text-lg font-light leading-relaxed text-muted md:text-xl">
              We&apos;d love for you to join us on our special day.
              <br />
              Please RSVP below.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-sm border border-border bg-white p-8 shadow-sm md:p-12"
          >
            <RSVPForm prefillName={guestName} inviteToken={token} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.6 }}
          >
            <Button
              variant="ghost"
              onClick={() => router.push("/")}
              className="font-light tracking-wide"
            >
              Back to Home
            </Button>
          </motion.div>
        </motion.div>
      </section>
    </main>
  );
}

