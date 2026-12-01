import { Router } from "express";
import validateRequest from "../../middleware/validateRequest";
import { authController } from "./auth.controller";
import { authValidation } from "./auth.validation";

const router = Router();

router.post("/signup", validateRequest({ body: authValidation.signupSchema }), authController.signup);
router.post("/login", validateRequest({ body: authValidation.loginSchema }), authController.login);

export const authRoutes = router;
