import type { NextFunction, Request, Response } from "express";
import AppError, { type FieldError } from "../utils/AppError";

type PgError = Error & { code?: string };

const isClientHttpError = (err: unknown): err is Error & { status: number; expose: true } =>
  err instanceof Error &&
  "status" in err &&
  typeof err.status === "number" &&
  err.status >= 400 &&
  err.status < 500 &&
  "expose" in err &&
  err.expose === true;

// Must keep all 4 parameters, otherwise Express will not treat it as an error handler
const globalErrorHandler = (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  let statusCode = 500;
  let message = "Something went wrong. Please try again later.";
  let errors: FieldError[] | undefined;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    errors = err.errors;
  } else if (err instanceof SyntaxError && "body" in err) {
    statusCode = 400;
    message = "Request body contains invalid JSON";
  } else if (isClientHttpError(err)) {
    // errors thrown by express.json() itself, e.g. payload too large
    statusCode = err.status;
    message = err.message;
  } else if (err instanceof Error) {
    const code = (err as PgError).code;

    if (code === "23505") {
      statusCode = 409;
      message = "Resource already exists";
    } else if (code === "23514" || code === "22P02" || code === "22003" || code === "22007" || code === "22008") {
      statusCode = 400;
      message = "Invalid input data";
    } else if (code === "23503") {
      statusCode = 400;
      message = "Related resource does not exist";
    }
  }

  if (statusCode === 500) {
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors ? { errors } : {}),
  });
};

export default globalErrorHandler;
