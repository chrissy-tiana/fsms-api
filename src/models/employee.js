import mongoose from "mongoose";
import { USER_ROLES, DEPARTMENTS } from "../utils/consts.js";

const EmployeeSchema = mongoose.Schema(
  {
    employeeID: {
      type: String,
      required: true,
      unique: true,
      default: () => {
        const timestamp = Date.now().toString();
        const randomChars = Math.random().toString(36).substring(2, 8);
        return `EMP${timestamp.slice(-6)}${randomChars.toUpperCase()}`;
      },
    },
    name: { type: String, required: true, trim: true },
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
    phone: { type: String, required: true, trim: true },
    address: { type: String, trim: true },
    role: { type: String, enum: USER_ROLES, required: true },
    department: { type: String, enum: DEPARTMENTS, required: true },
    dateJoined: { type: Date, default: Date.now(), required: true },
    status: {
      type: String,
      enum: ["active", "on_leave", "suspended", "terminated"],
      default: "active",
    },
    lastLogin: { type: Date },
    isActive: { type: Boolean, default: true },
    // branch: { type: mongoose.Schema.Types.ObjectId, ref: "Branch" },
    date_created: {
      type: Date,
      default: Date.now(),
    },
    date_updated: {
      type: Date,
      default: Date.now(),
    },
  },
  { timestamps: true }
);

EmployeeSchema.index({ employeeID: 1 }, { unique: true });
EmployeeSchema.index({ email: 1 }, { unique: true });

export const Employee = mongoose.model("Employee", EmployeeSchema);
