import { Router } from "express";
import * as authController from "../controllers/auth.controller.js";
import { authenticate } from "../middlewares/authenticate.js";
import { authLimiter } from "../middlewares/rateLimiter.js";
import { validateLogin } from "../middlewares/validate.js";

/** Public auth endpoints, mounted at /api/auth. Only /me needs an access token. */
const router = Router();

router.post("/register", authLimiter, authController.register);
router.post("/login", authLimiter, validateLogin, authController.login);
router.post("/refresh", authController.refresh);
router.post("/logout", authController.logout);
router.get("/me", authenticate, authController.me);

export default router;
