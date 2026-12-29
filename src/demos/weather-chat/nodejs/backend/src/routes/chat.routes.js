import { Router } from "express";
import * as chatController from "../controllers/chat.controller.js";
import { validateChat } from "../middlewares/validateChat.js";

/** URL → middleware → controller. Mounted at /api/chat in app.js. */
const router = Router();

router.post("/", validateChat, chatController.sendMessage);

export default router;
