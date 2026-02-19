import express from "express";
import {
  getRooms,
  createRoom,
  joinRoom,
  leaveRoom
} from "../controllers/roomController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getRooms);
router.post("/", protect, createRoom);
router.post("/:roomId/join", protect, joinRoom);
router.post("/:roomId/leave", protect, leaveRoom);

export default router;
