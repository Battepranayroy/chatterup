import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";

const onlineUsers = new Map(); // userId -> socketId

const socketHandler = (io) => {

  // 🔐 SOCKET AUTH MIDDLEWARE
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (!token) {
        return next(new Error("Authentication error"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const user = await User.findById(decoded.id);

      if (!user) {
        return next(new Error("User not found"));
      }

      socket.user = user; // attach user to socket
      next();

    } catch (err) {
      next(new Error("Authentication failed"));
    }
  });


  io.on("connection", async (socket) => {

    console.log("🟢 New socket connected:", socket.id);
    console.log("Authenticated user:", socket.user?._id);
    const userId = socket.user._id.toString();

    console.log("User connected:", userId);

    // 🟢 Track online users
    onlineUsers.set(userId, socket.id);

    // Update DB online status
    await User.findByIdAndUpdate(userId, {
      isOnline: true
    });

    // Join personal room (for private emits)
    socket.join(userId);

    // Join all conversation rooms
    const conversations = await Conversation.find({
      participants: userId
    });

    conversations.forEach(conv => {
      socket.join(conv._id.toString());
    });

    // SEND MESSAGE EVENT
    socket.on("send_message", async ({ conversationId, content }) => {
      console.log("📩 Received send_message event:", conversationId, content);

      try {
        const conversation = await Conversation.findById(conversationId);

        if (!conversation) return;

        if (!conversation.participants.includes(userId)) return;

        const message = await Message.create({
          conversation: conversationId,
          sender: userId,
          content,
          readBy: [userId]
        });

        conversation.lastMessage = message._id;
        conversation.updatedAt = new Date();
        await conversation.save();

        await message.populate("sender", "name avatar");

        io.to(conversationId).emit("receive_message", message);

      } catch (error) {
        console.error("Send message error:", error);
      }
    });


    // TYPING INDICATOR
    socket.on("typing", ({ conversationId }) => {
      socket.to(conversationId).emit("typing", {
        conversationId,
        userId
      });
    });

    socket.on("stop_typing", ({ conversationId }) => {
      socket.to(conversationId).emit("stop_typing", {
        conversationId,
        userId
      });
    });


    // 👁 READ RECEIPT
    socket.on("mark_read", async ({ conversationId }) => {
      try {
        await Message.updateMany(
          {
            conversation: conversationId,
            readBy: { $ne: userId }
          },
          {
            $push: { readBy: userId }
          }
        );

        io.to(conversationId).emit("messages_read", {
          conversationId,
          userId
        });

      } catch (err) {
        console.error("Read receipt error:", err);
      }
    });


    // 🔴 DISCONNECT
    socket.on("disconnect", async () => {
      console.log("User disconnected:", userId);

      onlineUsers.delete(userId);

      await User.findByIdAndUpdate(userId, {
        isOnline: false,
        lastSeen: new Date()
      });

      io.emit("user_offline", { userId });
    });

  });

};

export default socketHandler;
