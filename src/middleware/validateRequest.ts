import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";
import AppError, { type FieldError } from "../utils/AppError";

type RequestSchemas = {
  body?: ZodType;
  params?: ZodType;
  query?: ZodType;
};

const validateRequest = (schemas: RequestSchemas) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const errors: FieldError[] = [];

    for (const key of ["params", "query", "body"] as const) {
      const schema = schemas[key];
      if (!schema) continue;

      const result = schema.safeParse(req[key] ?? {});
      if (!result.success) {
        for (const issue of result.error.issues) {
          errors.push({
            field: issue.path.length ? issue.path.join(".") : key,
            message: issue.message,
          });
        }
        continue;
      }

      // req.query is read-only in Express 5, so only the body is replaced with the parsed value
      if (key === "body") req.body = result.data;
    }

    if (errors.length) {
      throw new AppError(400, "Validation Error", errors);
    }

    next();
  };
};

export default validateRequest;
