import mongoose from "mongoose";

const roomSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 24 },
    description: { type: String, default: "" },
    createdBy: { type: String, default: "system" },
  },
  { timestamps: true }
);

export default mongoose.model("Room", roomSchema);
