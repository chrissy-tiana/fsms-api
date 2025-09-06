import express from "express";
import { FuelInventory } from "../models/fuel-inventory.js";
import { StockReceipt } from "../models/stock-receipt.js";

const router = express.Router();

// Get all inventory items
router.get("/", async (req, res) => {
  try {
    const inventory = await FuelInventory.find().sort({ fuelType: 1 });
    res.json({
      success: true,
      data: inventory,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch inventory",
      error: error.message,
    });
  }
});

// Get inventory by fuel type
router.get("/:fuelType", async (req, res) => {
  try {
    const inventory = await FuelInventory.findOne({ fuelType: req.params.fuelType });
    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: "Inventory item not found",
      });
    }
    res.json({
      success: true,
      data: inventory,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch inventory item",
      error: error.message,
    });
  }
});

// Create or update inventory item
router.post("/", async (req, res) => {
  try {
    const { fuelType, currentStock, minThreshold, maxCapacity } = req.body;

    const status = currentStock < minThreshold ? "low" : currentStock < minThreshold * 1.5 ? "medium" : "good";

    const inventory = await FuelInventory.findOneAndUpdate(
      { fuelType },
      {
        currentStock: parseFloat(currentStock),
        minThreshold: parseFloat(minThreshold),
        maxCapacity: parseFloat(maxCapacity),
        lastUpdated: new Date(),
        status,
      },
      { new: true, upsert: true }
    );

    res.status(201).json({
      success: true,
      data: inventory,
      message: "Inventory updated successfully",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Failed to update inventory",
      error: error.message,
    });
  }
});

// Add stock (stock in)
router.post("/stock-in", async (req, res) => {
  try {
    const { fuelType, quantity, source, notes, recordedBy, date } = req.body;

    const quantityFloat = parseFloat(quantity);

    // Create stock receipt record
    const stockReceipt = new StockReceipt({
      date: date || new Date(),
      fuelType,
      quantity: quantityFloat,
      source,
      notes,
      recordedBy,
    });

    await stockReceipt.save();

    // Update inventory
    const inventory = await FuelInventory.findOne({ fuelType });
    
    if (!inventory) {
      // Create new inventory item if doesn't exist
      const newInventory = new FuelInventory({
        fuelType,
        currentStock: quantityFloat,
        minThreshold: 2000, // Default threshold
        maxCapacity: 15000, // Default capacity
        lastUpdated: new Date(),
        status: quantityFloat < 2000 ? "low" : "good",
      });
      await newInventory.save();
    } else {
      // Update existing inventory
      const newStock = inventory.currentStock + quantityFloat;
      const status = newStock < inventory.minThreshold ? "low" : 
                   newStock < inventory.minThreshold * 1.5 ? "medium" : "good";
      
      await FuelInventory.findOneAndUpdate(
        { fuelType },
        {
          currentStock: newStock,
          lastUpdated: new Date(),
          status,
        }
      );
    }

    const updatedInventory = await FuelInventory.findOne({ fuelType });

    res.status(201).json({
      success: true,
      data: {
        stockReceipt,
        inventory: updatedInventory,
      },
      message: "Stock added successfully",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Failed to add stock",
      error: error.message,
    });
  }
});

// Get stock receipts
router.get("/stock-receipts/all", async (req, res) => {
  try {
    const { page = 1, limit = 20, fuelType, startDate, endDate } = req.query;
    
    let query = {};
    
    if (fuelType) query.fuelType = fuelType;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const receipts = await StockReceipt.find(query)
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await StockReceipt.countDocuments(query);

    res.json({
      success: true,
      data: receipts,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch stock receipts",
      error: error.message,
    });
  }
});

// Get inventory statistics
router.get("/stats/dashboard", async (req, res) => {
  try {
    const inventory = await FuelInventory.find();
    
    const totalValue = inventory.reduce((sum, item) => sum + item.currentStock * 6.5, 0);
    const totalStock = inventory.reduce((sum, item) => sum + item.currentStock, 0);
    const lowStockItems = inventory.filter(item => item.status === "low").length;

    // Recent stock receipts
    const recentReceipts = await StockReceipt.find()
      .sort({ date: -1 })
      .limit(5);

    res.json({
      success: true,
      data: {
        totalValue: Math.round(totalValue * 100) / 100,
        totalStock: Math.round(totalStock * 100) / 100,
        lowStockItems,
        totalFuelTypes: inventory.length,
        recentReceipts,
        inventory,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch inventory stats",
      error: error.message,
    });
  }
});

// Update inventory thresholds
router.patch("/:fuelType/thresholds", async (req, res) => {
  try {
    const { minThreshold, maxCapacity } = req.body;
    const { fuelType } = req.params;

    const inventory = await FuelInventory.findOneAndUpdate(
      { fuelType },
      {
        minThreshold: parseFloat(minThreshold),
        maxCapacity: parseFloat(maxCapacity),
        lastUpdated: new Date(),
      },
      { new: true }
    );

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: "Inventory item not found",
      });
    }

    // Update status based on new threshold
    const status = inventory.currentStock < inventory.minThreshold ? "low" : 
                 inventory.currentStock < inventory.minThreshold * 1.5 ? "medium" : "good";
    
    inventory.status = status;
    await inventory.save();

    res.json({
      success: true,
      data: inventory,
      message: "Thresholds updated successfully",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Failed to update thresholds",
      error: error.message,
    });
  }
});

export default router;