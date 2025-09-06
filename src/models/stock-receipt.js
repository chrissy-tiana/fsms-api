import mongoose from "mongoose";
const { Schema } = mongoose;

const StockReceiptSchema = mongoose.Schema(
  {
    receiptId: {
      type: String,
      required: true,
      unique: true,
      default: () => {
        const timestamp = Date.now().toString();
        const randomChars = Math.random().toString(36).substring(2, 6);
        return `STOCK${timestamp.slice(-8)}${randomChars.toUpperCase()}`;
      },
    },
    date: { type: Date, required: true },
    fuelType: {
      type: String,
      required: true,
      enum: ["Petrol", "Diesel", "Premium"],
    },
    quantity: { type: Number, required: true, min: 0 },
    source: { type: String, required: true },
    notes: { type: String },
    recordedBy: { type: String, required: true },
    recordedById: { type: mongoose.Schema.Types.ObjectId, ref: "Employee" },
  },
  { timestamps: true }
);

export const StockReceipt = mongoose.model("StockReceipt", StockReceiptSchema);
