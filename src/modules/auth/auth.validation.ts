import { z } from "zod";

const signupSchema = z.object({
  name: z
    .string({ error: "Name is required" })
    .trim()
    .min(1, { error: "Name is required" })
    .max(100, { error: "Name must be at most 100 characters" }),
  email: z
    .string({ error: "Email is required" })
    .trim()
    .toLowerCase()
    .pipe(z.email({ error: "Please provide a valid email address" })),
  password: z
    .string({ error: "Password is required" })
    .min(6, { error: "Password must be at least 6 characters" })
    .max(72, { error: "Password must be at most 72 characters" }),
  role: z
    .enum(["attendee", "organizer"], { error: "Role must be either attendee or organizer" })
    .default("attendee"),
});

const loginSchema = z.object({
  email: z
    .string({ error: "Email is required" })
    .trim()
    .toLowerCase()
    .pipe(z.email({ error: "Please provide a valid email address" })),
  password: z.string({ error: "Password is required" }).min(1, { error: "Password is required" }),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

export const authValidation = {
  signupSchema,
  loginSchema,
};
