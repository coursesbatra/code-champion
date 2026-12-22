import { Router } from "express";
import * as catalogController from "../controllers/catalog.controller.js";
import * as reviewController from "../controllers/review.controller.js";

/** Shop data. Mounted at /api by app.js. */
const router = Router();

router.get("/catalog", catalogController.getCatalog);
router.get("/brands", reviewController.listBrands);
router.get("/products", catalogController.listProducts);
router.get("/products/:slug", catalogController.getProduct);
router.get("/products/:slug/reviews", reviewController.listReviews);
router.post("/products/:slug/reviews", reviewController.createReview);

export default router;
