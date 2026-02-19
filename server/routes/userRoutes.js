import express from "express";
import { searchUserByEmail } from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/search", protect, searchUserByEmail);


export default router;
