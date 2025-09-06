import mongoose from "mongoose";

const FuelInventorySchema = mongoose.Schema(
  {
    fuelType: {
      type: String,
      enum: ["Petrol", "Diesel", "Premium"],
      required: true,
    },
    currentStock: { type: Number, required: true, min: 0 },
    minThreshold: { type: Number, required: true, min: 0 },
    maxCapacity: { type: Number, required: true, min: 0 },
    lastUpdated: { type: Date, default: Date.now },
    status: { type: String, enum: ["low", "medium", "good"], default: "good" },
  },
  { timestamps: true }
);

FuelInventorySchema.index({ fuelType: 1 }, { unique: true });

export const FuelInventory = mongoose.model(
  "FuelInventory",
  FuelInventorySchema
);
