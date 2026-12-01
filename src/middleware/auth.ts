import type { NextFunction, Request, Response } from "express";
import AppError from "../utils/AppError";
import { verifyToken, type UserRole } from "../utils/jwt";

// Accepts both "Authorization: Bearer <token>" and "Authorization: <token>"
const extractToken = (header?: string): string | null => {
  if (!header) return null;

  const parts = header.trim().split(/\s+/);
  if (parts.length === 1) return parts[0] || null;
  if (parts.length === 2 && parts[0]?.toLowerCase() === "bearer") return parts[1] || null;

  return null;
};

const auth = (...allowedRoles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const token = extractToken(req.headers.authorization);
    if (!token) {
      throw new AppError(401, "Authentication token is missing or malformed");
    }

    try {
      req.user = verifyToken(token);
    } catch {
      throw new AppError(401, "Invalid or expired token");
    }

    if (allowedRoles.length && !allowedRoles.includes(req.user.role)) {
      throw new AppError(403, "You do not have permission to perform this action");
    }

    next();
  };
};

export default auth;
