import mongoose from "mongoose";
import { DEPARTMENTS, USER_ROLES } from "../utils/consts.js";

const UserSchema = mongoose.Schema(
  {
    userID: {
      type: String,
      required: true,
      unique: true,
      default: () => {
        const timestamp = Date.now().toString();
        const randomChars = Math.random().toString(36).substring(2, 15);
        return `user_${timestamp}_${randomChars}`;
      },
    },
    employeeID: {
      type: String,
      required: true,
      unique: true,
      default: () => {
        const timestamp = Date.now().toString();
        const randomChars = Math.random().toString(36).substring(2, 15);
        return `employee_${timestamp}_${randomChars}`;
      },
    },
    fullName: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      validate: {
        validator: (v) => /\S+@\S+\.\S+/.test(v),
        message: "Invalid email address",
      },
    },
    password: { type: String, required: true },
    phone: { type: String, required: true },
    role: {
      type: String,
      enum: USER_ROLES,
      required: true,
    },
    department: {
      type: String,
      enum: DEPARTMENTS,
    },
    // employee: { type: mongoose.Schema.Types.ObjectId, ref: "Employee" },
    // branch: {
    //   type: mongoose.Schema.Types.ObjectId,
    //   ref: "Branch",
    //   //   required: true,
    // },
    date_created: { type: Date, default: Date.now() },
    date_updated: { type: Date, default: Date.now() },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const User = mongoose.model("User", UserSchema);

export default User;
