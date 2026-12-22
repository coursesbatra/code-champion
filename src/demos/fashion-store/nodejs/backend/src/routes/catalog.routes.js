import { Router } from "express";
import * as catalogController from "../controllers/catalog.controller.js";

/** Read-only shop data. Mounted at /api in app.js. */
const router = Router();

router.get("/catalog", catalogController.getCatalog);
router.get("/products", catalogController.listProducts);
router.get("/products/:slug", catalogController.getProduct);

export default router;
