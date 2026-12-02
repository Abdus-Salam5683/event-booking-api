import type { JwtUser } from "../utils/jwt";

declare module "express-serve-static-core" {
  interface Request {
    user?: JwtUser;
  }
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtUser;
    }
  }
}