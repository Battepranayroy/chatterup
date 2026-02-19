import Conversation from "../models/Conversation.js";
import User from "../models/User.js";
import mongoose from "mongoose";

// GET OR CREATE CONVERSATION
// POST /api/conversations
export const getOrCreateConversation = async (req, res) => {
  const { userId } = req.body; // other user id
  const currentUserId = req.user._id;

  if (!userId) {
    return res.status(400).json({ message: "UserId required" });
  }

  if (userId === currentUserId.toString()) {
    return res.status(400).json({ message: "Cannot chat with yourself" });
  }

  // Check if conversation already exists
  // Always sort participants
  const participants = [currentUserId, userId].sort();

  let conversation = await Conversation.findOne({
    participants
  });

  if (!conversation) {
    conversation = await Conversation.create({
      participants: [currentUserId, userId]
    });
  }

  conversation = await conversation.populate(
    "participants",
    "name email avatar isOnline"
  );

  res.status(200).json({ conversation });

};


// ================= GET MY CONVERSATIONS =================
export const getMyConversations = async (req, res, next) => {
  try {
    const conversations = await Conversation.find({
      participants: req.user._id
    })
      .populate("participants", "name email avatar isOnline")
      .populate({
        path: "lastMessage",
        populate: {
          path: "sender",
          select: "name"
        }
      })
      .sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      count: conversations.length,
      conversations
    });

  } catch (error) {
    next(error);
  }
};
