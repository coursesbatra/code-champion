import { Router } from "express";
import * as taskController from "../controllers/task.controller.js";
import { validateId } from "../middlewares/validateId.js";

/** URL → middleware → controller. Mounted at /api/tasks in app.js. */
const router = Router();

router.get("/", taskController.getAll);
router.get("/:id", validateId, taskController.getOne);
router.post("/", taskController.create);
router.put("/:id", validateId, taskController.update);
router.delete("/:id", validateId, taskController.remove);

export default router;
