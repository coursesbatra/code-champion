import { Router } from "express";
import { PERMISSIONS } from "../config/roles.js";
import * as userController from "../controllers/user.controller.js";
import { authenticate } from "../middlewares/authenticate.js";
import { authorize } from "../middlewares/authorize.js";
import { validateId } from "../middlewares/validate.js";

/** User management, mounted at /api/users. Every route: authenticate first, then check the permission. */
const router = Router();

router.use(authenticate);

router.get("/", authorize(PERMISSIONS.USERS_READ), userController.list);
router.patch("/:id/role", authorize(PERMISSIONS.USERS_UPDATE_ROLE), validateId, userController.updateRole);
router.delete("/:id", authorize(PERMISSIONS.USERS_DELETE), validateId, userController.remove);

export default router;
