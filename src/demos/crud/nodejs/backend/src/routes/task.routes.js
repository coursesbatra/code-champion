import { Router } from "express";
import * as taskController from "../controllers/task.controller.js";
import { validateId, validateTask } from "../middlewares/validate.js";

/** URL → middleware → controller. Mounted at /api/tasks in app.js. */
const router = Router();

router.get("/", taskController.getAll);
router.get("/:id", validateId, taskController.getOne);
router.post("/", validateTask, taskController.create);
router.put("/:id", validateId, validateTask, taskController.update);
router.delete("/:id", validateId, taskController.remove);

export default router;
