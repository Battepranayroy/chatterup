import Message from "../models/Message.js";
import Conversation from "../models/Conversation.js";
import mongoose from "mongoose";

// POST /api/messages
export const sendMessage = async (req, res, next) => {
  try {
    const { conversationId, content } = req.body;

    if (!mongoose.Types.ObjectId.isValid(conversationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID"
      });
    }

    if (!content) {
      return res.status(400).json({
        success: false,
        message: "Message content is required"
      });
    }

    // Ensure conversation exists
    const conversation = await Conversation.findById(conversationId);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found"
      });
    }

    // Ensure user is participant
    if (!conversation.participants.includes(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "Access denied"
      });
    }

    const message = await Message.create({
      conversation: conversationId,
      sender: req.user._id,
      content,
      readBy: [req.user._id]
    });

    // Update lastMessage in conversation
    conversation.lastMessage = message._id;
    conversation.updatedAt = new Date();
    await conversation.save();

    await message.populate("sender", "name avatar");

    res.status(201).json({
      success: true,
      message
    });

  } catch (error) {
    next(error);
  }
};

// GET /api/messages/:conversationId
export const getMessages = async (req, res, next) => {
  try {
    const { conversationId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(conversationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID"
      });
    }

    const conversation = await Conversation.findById(conversationId);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found"
      });
    }

    // Ensure user belongs to conversation
    if (!conversation.participants.includes(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "Access denied"
      });
    }

    const messages = await Message.find({
      conversation: conversationId
    })
      .sort({ createdAt: 1 })
      .populate("sender", "name avatar");

    res.status(200).json({
      success: true,
      count: messages.length,
      messages
    });

  } catch (error) {
    next(error);
  }
};
