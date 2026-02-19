import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import http from "http";
import { Server } from "socket.io";
import socketHandler from "./socket/socketHandler.js";

import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import roomRoutes from "./routes/roomRoutes.js";
import conversationRoutes from "./routes/conversationRoutes.js";
import { errorHandler } from "./middleware/errorMiddleware.js";

dotenv.config();
const app=express();

// Create HTTP server
const server = http.createServer(app);

// Create Socket.io server
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

//middlewares
app.use(express.json())
app.use(cors())

//route
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/conversations", conversationRoutes);

app.get('/',(req,res)=>{
    res.send("chatterup app is running....")
});


//at last of all routes and middlewares
app.use(errorHandler);

// Attach socket logic
socketHandler(io);

const startServer = async () => {
  await connectDB();

  server.listen(process.env.PORT, () => {
    console.log(`Server running on port ${process.env.PORT}`);
  });
};


startServer();

