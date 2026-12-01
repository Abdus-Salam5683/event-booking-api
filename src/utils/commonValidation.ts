import { z } from "zod";

export const idParamSchema = z.object({
  id: z.coerce
    .number({ error: "id must be a positive integer" })
    .int({ error: "id must be a positive integer" })
    .positive({ error: "id must be a positive integer" }),
});
