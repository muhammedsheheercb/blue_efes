import { z } from "zod";

/**
 * Client-side rules for the booking form. Field names match the reference
 * form's submitted fields. Limits mirror the reference inputs' `maxLength`,
 * `required` and `type="email"` attributes and the guests stepper's 1–20 range.
 */
export const bookingSchema = z.object({
  date: z.string().min(1, "Pick a day."),
  time: z.string().min(1, "Pick a time."),
  party_size: z
    .number()
    .int()
    .min(1, "At least one guest, please.")
    .max(20, "For more than 20 guests, call the restaurant."),
  guest_name: z
    .string()
    .trim()
    .min(1, "Tell us your name.")
    .max(100, "That name is a little long."),
  guest_phone: z
    .string()
    .trim()
    .min(1, "We need a mobile number to confirm your booking.")
    .max(30, "That number looks too long."),
  country: z.string().min(2),
  guest_email: z
    .string()
    .trim()
    .max(254, "That email looks too long.")
    .refine((v) => v === "" || z.email().safeParse(v).success, {
      message: "That email doesn't look right.",
    }),
  notes: z.string().max(500, "Keep notes under 500 characters."),
});

export type BookingValues = z.infer<typeof bookingSchema>;

/** Fields that live on the first ("when") step. */
export const WHEN_FIELDS = ["date", "time", "party_size"] as const;
