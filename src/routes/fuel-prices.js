import express from "express";
import { FuelPrice } from "../models/fuel-price.js";

const router = express.Router();

// Get current fuel prices
router.get("/current", async (req, res) => {
  try {
    const prices = await FuelPrice.find({ isActive: true })
      .sort({ effectiveDate: -1 });
    
    // Get the latest price for each fuel type
    const currentPrices = {};
    prices.forEach(price => {
      if (!currentPrices[price.fuelType]) {
        currentPrices[price.fuelType] = price;
      }
    });

    res.json({
      success: true,
      data: Object.values(currentPrices),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch current prices",
      error: error.message,
    });
  }
});

// Get all fuel prices with history
router.get("/", async (req, res) => {
  try {
    const { page = 1, limit = 20, fuelType } = req.query;
    
    let query = {};
    if (fuelType) query.fuelType = fuelType;

    const prices = await FuelPrice.find(query)
      .populate('updatedById', 'name email')
      .sort({ effectiveDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await FuelPrice.countDocuments(query);

    res.json({
      success: true,
      data: prices,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch fuel prices",
      error: error.message,
    });
  }
});

// Create/Update fuel price
router.post("/", async (req, res) => {
  try {
    const { fuelType, price, effectiveDate, notes, updatedBy } = req.body;

    // Deactivate previous prices for this fuel type
    await FuelPrice.updateMany(
      { fuelType, isActive: true },
      { isActive: false }
    );

    const fuelPrice = new FuelPrice({
      fuelType,
      price: parseFloat(price),
      effectiveDate: effectiveDate || new Date(),
      updatedBy: updatedBy || "System",
      notes,
      isActive: true,
    });

    const savedPrice = await fuelPrice.save();

    res.status(201).json({
      success: true,
      data: savedPrice,
      message: "Fuel price updated successfully",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Failed to update fuel price",
      error: error.message,
    });
  }
});

// Get price history for specific fuel type
router.get("/:fuelType/history", async (req, res) => {
  try {
    const { fuelType } = req.params;
    const { limit = 10 } = req.query;

    const history = await FuelPrice.find({ fuelType })
      .populate('updatedById', 'name email')
      .sort({ effectiveDate: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: history,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch price history",
      error: error.message,
    });
  }
});

// Get fuel price statistics
router.get("/stats/dashboard", async (req, res) => {
  try {
    const currentPrices = await FuelPrice.find({ isActive: true });
    
    // Calculate average price and price changes
    const totalPrice = currentPrices.reduce((sum, price) => sum + price.price, 0);
    const averagePrice = totalPrice / currentPrices.length || 0;
    
    // Get yesterday's prices for comparison
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    const yesterdayPrices = await FuelPrice.find({
      effectiveDate: { $gte: yesterday },
      isActive: false
    });

    const priceChanges = currentPrices.map(current => {
      const previous = yesterdayPrices.find(p => p.fuelType === current.fuelType);
      const change = previous ? current.price - previous.price : 0;
      return {
        fuelType: current.fuelType,
        currentPrice: current.price,
        change,
        changePercent: previous ? ((change / previous.price) * 100) : 0,
      };
    });

    res.json({
      success: true,
      data: {
        currentPrices,
        averagePrice: Math.round(averagePrice * 100) / 100,
        priceChanges,
        totalFuelTypes: currentPrices.length,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch price statistics",
      error: error.message,
    });
  }
});

export default router;