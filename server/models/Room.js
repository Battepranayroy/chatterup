import mongoose from "mongoose";

const roomSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Room name is required"],
      unique: true,
      trim: true,
      maxlength: [50, "Room name too long"]
    },

    description: {
      type: String,
      maxlength: [200, "Description too long"],
      default: ""
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    ],

    lastMessage: {
      content: String,
      sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      },
      timestamp: Date
    }
  },
  {
    timestamps: true
  }
);

// Index for faster search
roomSchema.index({ name: 1 });

const Room = mongoose.model("Room", roomSchema);
export default Room;
