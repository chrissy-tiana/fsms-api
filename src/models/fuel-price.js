import mongoose from "mongoose";

const FuelPriceSchema = mongoose.Schema(
  {
    fuelType: {
      type: String,
      enum: ["Petrol", "Diesel", "Premium"],
      required: true,
    },
    price: { 
      type: Number, 
      required: true, 
      min: 0 
    },
    effectiveDate: { 
      type: Date, 
      required: true, 
      default: Date.now 
    },
    isActive: { 
      type: Boolean, 
      default: true 
    },
    updatedBy: { 
      type: String, 
      required: true 
    },
    updatedById: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User" 
    },
    notes: { 
      type: String 
    },
  },
  { timestamps: true }
);

FuelPriceSchema.index({ fuelType: 1, effectiveDate: -1 });
FuelPriceSchema.index({ isActive: 1 });

export const FuelPrice = mongoose.model("FuelPrice", FuelPriceSchema);
