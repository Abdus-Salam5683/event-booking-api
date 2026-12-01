import { z } from "zod";

const createBookingSchema = z.object({
  event_id: z
    .number({ error: "event_id must be a number" })
    .int({ error: "event_id must be a positive integer" })
    .positive({ error: "event_id must be a positive integer" }),
  tickets_booked: z
    .number({ error: "tickets_booked must be a number" })
    .int({ error: "tickets_booked must be a whole number" })
    .min(1, { error: "Must be at least 1" }),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;

export const bookingValidation = {
  createBookingSchema,
};
