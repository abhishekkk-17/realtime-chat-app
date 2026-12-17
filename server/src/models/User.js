import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true, minlength: 3, maxlength: 20 },
    password: { type: String, required: true },
    color: { type: String, default: "#E8845C" },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
