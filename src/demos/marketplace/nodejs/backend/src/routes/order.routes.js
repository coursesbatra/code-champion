import { Router } from "express";
import * as orderController from "../controllers/order.controller.js";
import { validateId } from "../middlewares/validateId.js";

/** Mounted at /api/orders in app.js. */
const router = Router();

router.post("/", orderController.create);
router.get("/:id", validateId, orderController.getOne);

export default router;
