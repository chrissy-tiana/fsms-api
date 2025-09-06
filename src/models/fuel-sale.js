import mongoose from "mongoose";
const { Schema } = mongoose;

const FuelSaleSchema = mongoose.Schema(
  {
    saleId: {
      type: String,
      required: true,
      unique: true,
      default: () => {
        const timestamp = Date.now().toString();
        const randomChars = Math.random().toString(36).substring(2, 6);
        return `SALE${timestamp.slice(-8)}${randomChars.toUpperCase()}`;
      },
    },
    dateTime: { type: Date, required: true },
    pumpNumber: { type: String, required: true },
    fuelType: {
      type: String,
      enum: ["Petrol", "Diesel", "Premium"],
      required: true,
    },
    openingReading: { type: Number, required: true, min: 0 },
    closingReading: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: function (v) {
          return v >= this.openingReading;
        },
        message:
          "Closing reading must be greater than or equal to opening reading",
      },
    },
    pricePerLiter: { type: Number, required: true, min: 0 },
    totalVolume: {
      type: Number,
      required: true,
      min: 0,
    },
    totalAmount: { type: Number, required: true, min: 0 },
    attendant: { type: String, required: true },
    attendantId: { type: mongoose.Schema.Types.ObjectId, ref: "Employee" },
    shift: { type: mongoose.Schema.Types.ObjectId, ref: "Shift" },
    paymentMethod: {
      type: String,
      enum: ["cash", "card", "mobile_money"],
      default: "cash",
    },
    status: {
      type: String,
      enum: ["completed", "pending", "cancelled"],
      default: "completed",
    },
  },
  { timestamps: true }
);

FuelSaleSchema.index({ dateTime: 1 });
FuelSaleSchema.index({ attendantId: 1 });
FuelSaleSchema.index({ fuelType: 1 });

export const FuelSale = mongoose.model("FuelSale", FuelSaleSchema);
