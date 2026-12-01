import { z } from "zod";

const requiredText = (field: string, max: number) =>
  z
    .string({ error: `${field} is required` })
    .trim()
    .min(1, { error: `${field} is required` })
    .max(max, { error: `${field} must be at most ${max} characters` });

const eventFields = {
  title: requiredText("Title", 200),
  description: requiredText("Description", 5000),
  category: requiredText("Category", 50),
  date: z
    .string({ error: "Date is required" })
    .trim()
    .refine((value) => !Number.isNaN(Date.parse(value)), { error: "Date must be a valid date-time (ISO 8601)" }),
  location: requiredText("Location", 255),
  total_seats: z
    .number({ error: "total_seats must be a number" })
    .int({ error: "total_seats must be a whole number" })
    .positive({ error: "total_seats must be greater than 0" })
    .max(1_000_000, { error: "total_seats is too large" }),
  price: z
    .number({ error: "price must be a number" })
    .min(0, { error: "price must be 0 or greater" })
    .max(99_999_999.99, { error: "price is too large" })
    .refine((value) => Math.round(value * 100) / 100 === value, {
      error: "price can have at most 2 decimal places",
    }),
};

const createEventSchema = z.object(eventFields);

const updateEventSchema = z
  .object(eventFields)
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    error: "Provide at least one field to update (title, description, category, date, location, total_seats, price)",
  });

const eventQuerySchema = z.object({
  search: z.string({ error: "search must be a single text value" }).trim().max(100).optional(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;

export const eventValidation = {
  createEventSchema,
  updateEventSchema,
  eventQuerySchema,
};
