import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    room: { type: String, required: true, index: true },
    username: { type: String, required: true },
    color: { type: String, default: "#E8845C" },
    text: { type: String, required: true, maxlength: 1000 },
  },
  { timestamps: true }
);

export default mongoose.model("Message", messageSchema);
