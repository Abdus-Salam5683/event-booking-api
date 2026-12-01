import jwt, { type SignOptions } from "jsonwebtoken";
import config from "../config";

export type UserRole = "attendee" | "organizer";

export type JwtUser = {
  id: number;
  role: UserRole;
};

export const createToken = (payload: JwtUser): string => {
  return jwt.sign(payload, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn as SignOptions["expiresIn"],
  });
};

export const verifyToken = (token: string): JwtUser => {
  const decoded = jwt.verify(token, config.jwtSecret);

  if (typeof decoded === "string" || typeof decoded.id !== "number" || typeof decoded.role !== "string") {
    throw new Error("Malformed token payload");
  }

  return { id: decoded.id, role: decoded.role as UserRole };
};
