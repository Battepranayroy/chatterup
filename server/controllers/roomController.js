import Room from "../models/Room.js";
import mongoose from "mongoose";

// ================= GET ALL ROOMS =================
export const getRooms = async (req, res, next) => {
  try {
    const rooms = await Room.find()
      .populate("createdBy", "name avatar")
      .populate("members", "name avatar isOnline")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: rooms.length,
      rooms
    });

  } catch (error) {
    next(error);
  }
};


// ================= CREATE ROOM =================
export const createRoom = async (req, res, next) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Room name is required"
      });
    }

    // Case-insensitive unique check
    const existingRoom = await Room.findOne({
      name: { $regex: `^${name}$`, $options: "i" }
    });

    if (existingRoom) {
      return res.status(400).json({
        success: false,
        message: "Room name already exists"
      });
    }

    const room = await Room.create({
      name,
      description,
      createdBy: req.user._id,
      members: [req.user._id]
    });

    await room.populate("createdBy", "name avatar");

    res.status(201).json({
      success: true,
      room
    });

  } catch (error) {
    next(error);
  }
};


// ================= JOIN ROOM =================
export const joinRoom = async (req, res, next) => {
  try {
    const { roomId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(roomId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid room ID"
      });
    }

    const room = await Room.findByIdAndUpdate(
      roomId,
      { $addToSet: { members: req.user._id } },
      { new: true }
    );

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Joined room successfully"
    });

  } catch (error) {
    next(error);
  }
};


// ================= LEAVE ROOM =================
export const leaveRoom = async (req, res, next) => {
  try {
    const { roomId } = req.params;

    const room = await Room.findByIdAndUpdate(
      roomId,
      { $pull: { members: req.user._id } },
      { new: true }
    );

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Left room successfully"
    });

  } catch (error) {
    next(error);
  }
};
