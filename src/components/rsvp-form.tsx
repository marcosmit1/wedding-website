"use client";

import * as React from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createClientComponentClient } from "@/lib/supabase/client";
import { Toast, ToastType } from "@/components/ui/toast";

interface RSVPFormProps {
  onSuccess?: () => void;
  prefillName?: string;
  inviteToken?: string;
}

export function RSVPForm({ onSuccess, prefillName, inviteToken }: RSVPFormProps) {
  const [formData, setFormData] = useState({
    fullName: prefillName || "",
    email: "",
    attending: "",
    dietaryRequirements: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: ToastType; isVisible: boolean }>({
    message: "",
    type: "success",
    isVisible: false,
  });

  const supabase = createClientComponentClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // If invite token is provided, update existing guest record
      if (inviteToken) {
        const { data: existingGuestByToken } = await supabase
          .from("guests")
          .select("id, email")
          .eq("invite_token", inviteToken)
          .single();

        if (existingGuestByToken) {
          // Update existing guest
          const { error } = await supabase
            .from("guests")
            .update({
              full_name: formData.fullName,
              email: formData.email,
              attending: formData.attending === "yes",
              dietary_requirements: formData.dietaryRequirements || null,
              message: formData.message || null,
              responded_at: new Date().toISOString(),
            })
            .eq("id", existingGuestByToken.id);

          if (error) throw error;
        } else {
          // Token doesn't exist, create new guest
          const { error } = await supabase.from("guests").insert({
            full_name: formData.fullName,
            email: formData.email,
            attending: formData.attending === "yes",
            dietary_requirements: formData.dietaryRequirements || null,
            message: formData.message || null,
            invite_token: inviteToken,
            responded_at: new Date().toISOString(),
          });

          if (error) throw error;
        }
      } else {
        // No invite token - check for duplicate email
        const { data: existingGuest } = await supabase
          .from("guests")
          .select("email")
          .eq("email", formData.email)
          .single();

        if (existingGuest) {
          setToast({
            message: "This email has already been used. Please use a different email.",
            type: "error",
            isVisible: true,
          });
          setIsSubmitting(false);
          return;
        }

        // Insert new guest
        const { error } = await supabase.from("guests").insert({
          full_name: formData.fullName,
          email: formData.email,
          attending: formData.attending === "yes",
          dietary_requirements: formData.dietaryRequirements || null,
          message: formData.message || null,
          responded_at: new Date().toISOString(),
        });

        if (error) throw error;
      }

      setToast({
        message: "Thank you for your RSVP! We look forward to celebrating with you.",
        type: "success",
        isVisible: true,
      });

      // Track invite open if token provided (this is handled in the invite page, but kept here for completeness)
      // The opened_at is already tracked when the invite page loads

      // Reset form
      setFormData({
        fullName: "",
        email: "",
        attending: "",
        dietaryRequirements: "",
        message: "",
      });

      setTimeout(() => {
        if (onSuccess) onSuccess();
      }, 2000);
    } catch (error) {
      console.error("Error submitting RSVP:", error);
      setToast({
        message: "Something went wrong. Please try again.",
        type: "error",
        isVisible: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label
            htmlFor="fullName"
            className="mb-2 block text-xs font-light tracking-[0.1em] uppercase text-muted"
          >
            Full Name *
          </label>
          <Input
            id="fullName"
            type="text"
            required
            value={formData.fullName}
            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
            placeholder="Enter your full name"
          />
        </div>

        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-xs font-light tracking-[0.1em] uppercase text-muted"
          >
            Email *
          </label>
          <Input
            id="email"
            type="email"
            required
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="your.email@example.com"
          />
        </div>

        <div>
          <label className="mb-2 block text-xs font-light tracking-[0.1em] uppercase text-muted">
            Will you be attending? *
          </label>
          <div className="flex flex-col gap-3 sm:flex-row sm:gap-6">
            <label className="flex cursor-pointer items-center gap-3">
              <input
                type="radio"
                name="attending"
                value="yes"
                required
                checked={formData.attending === "yes"}
                onChange={(e) => setFormData({ ...formData, attending: e.target.value })}
                className="h-4 w-4 cursor-pointer accent-foreground"
              />
              <span className="text-sm font-light">Yes, I&apos;ll be there</span>
            </label>
            <label className="flex cursor-pointer items-center gap-3">
              <input
                type="radio"
                name="attending"
                value="no"
                required
                checked={formData.attending === "no"}
                onChange={(e) => setFormData({ ...formData, attending: e.target.value })}
                className="h-4 w-4 cursor-pointer accent-foreground"
              />
              <span className="text-sm font-light">Sorry, I can&apos;t make it</span>
            </label>
          </div>
        </div>

        <div>
          <label
            htmlFor="dietary"
            className="mb-2 block text-xs font-light tracking-[0.1em] uppercase text-muted"
          >
            Dietary Requirements
          </label>
          <Input
            id="dietary"
            type="text"
            value={formData.dietaryRequirements}
            onChange={(e) => setFormData({ ...formData, dietaryRequirements: e.target.value })}
            placeholder="Vegetarian, allergies, etc. (optional)"
          />
        </div>

        <div>
          <label
            htmlFor="message"
            className="mb-2 block text-xs font-light tracking-[0.1em] uppercase text-muted"
          >
            Message (Optional)
          </label>
          <Textarea
            id="message"
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            placeholder="Leave a message for the happy couple..."
            rows={4}
          />
        </div>

        <div className="pt-8">
          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-sm border border-foreground bg-transparent px-8 py-5 text-sm font-light tracking-wider text-foreground transition-all hover:bg-foreground hover:text-white disabled:opacity-50"
            size="lg"
          >
            {isSubmitting ? "Submitting..." : "Submit RSVP"}
          </Button>
        </div>
      </form>

      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.isVisible}
        onClose={() => setToast({ ...toast, isVisible: false })}
      />
    </>
  );
}

