import mongoose from "mongoose";

const BranchSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    address: { type: String, trim: true },
    date_created: {
      type: Date,
      default: Date.now(),
    },
    date_updated: {
      type: Date,
      default: Date.now(),
    },
  },
  {
    timestamps: true,
  }
);

BranchSchema.index(
  {
    name: 1,
  },
  {
    unique: true,
  }
);

export const Branch = mongoose.model("Branch", BranchSchema);
