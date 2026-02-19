import express from "express";
import {
  getOrCreateConversation,
  getMyConversations
} from "../controllers/conversationController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getMyConversations);
router.post("/", protect, getOrCreateConversation);

export default router;
