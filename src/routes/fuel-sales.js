import express from "express";
import { FuelSale } from "../models/fuel-sale.js";
import { FuelInventory } from "../models/fuel-inventory.js";

const router = express.Router();

// Get all fuel sales
router.get("/", async (req, res) => {
  try {
    const { startDate, endDate, fuelType, attendant, page = 1, limit = 50 } = req.query;
    
    let query = {};
    
    // Date range filter
    if (startDate || endDate) {
      query.dateTime = {};
      if (startDate) query.dateTime.$gte = new Date(startDate);
      if (endDate) query.dateTime.$lte = new Date(endDate);
    }
    
    // Fuel type filter
    if (fuelType) query.fuelType = fuelType;
    
    // Attendant filter
    if (attendant) query.attendant = { $regex: attendant, $options: 'i' };

    const sales = await FuelSale.find(query)
      .sort({ dateTime: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await FuelSale.countDocuments(query);

    res.json({
      success: true,
      data: sales,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch fuel sales",
      error: error.message,
    });
  }
});

// Get fuel sale by ID
router.get("/:id", async (req, res) => {
  try {
    const sale = await FuelSale.findById(req.params.id);
    if (!sale) {
      return res.status(404).json({
        success: false,
        message: "Fuel sale not found",
      });
    }
    res.json({
      success: true,
      data: sale,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch fuel sale",
      error: error.message,
    });
  }
});

// Create new fuel sale
router.post("/", async (req, res) => {
  try {
    const {
      dateTime,
      pumpNumber,
      fuelType,
      openingReading,
      closingReading,
      pricePerLiter,
      attendant,
      paymentMethod = "cash",
    } = req.body;

    // Calculate volume and amount
    const totalVolume = parseFloat(closingReading) - parseFloat(openingReading);
    const totalAmount = totalVolume * parseFloat(pricePerLiter);

    const fuelSale = new FuelSale({
      dateTime,
      pumpNumber,
      fuelType,
      openingReading: parseFloat(openingReading),
      closingReading: parseFloat(closingReading),
      pricePerLiter: parseFloat(pricePerLiter),
      totalVolume,
      totalAmount,
      attendant,
      paymentMethod,
      status: "completed",
    });

    const savedSale = await fuelSale.save();

    // Update inventory
    try {
      await FuelInventory.findOneAndUpdate(
        { fuelType },
        { 
          $inc: { currentStock: -totalVolume },
          lastUpdated: new Date()
        }
      );
    } catch (inventoryError) {
      console.warn("Failed to update inventory:", inventoryError.message);
    }

    res.status(201).json({
      success: true,
      data: savedSale,
      message: "Fuel sale recorded successfully",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Failed to create fuel sale",
      error: error.message,
    });
  }
});

// Update fuel sale
router.put("/:id", async (req, res) => {
  try {
    const {
      dateTime,
      pumpNumber,
      fuelType,
      openingReading,
      closingReading,
      pricePerLiter,
      attendant,
      paymentMethod,
    } = req.body;

    const totalVolume = parseFloat(closingReading) - parseFloat(openingReading);
    const totalAmount = totalVolume * parseFloat(pricePerLiter);

    const sale = await FuelSale.findByIdAndUpdate(
      req.params.id,
      {
        dateTime,
        pumpNumber,
        fuelType,
        openingReading: parseFloat(openingReading),
        closingReading: parseFloat(closingReading),
        pricePerLiter: parseFloat(pricePerLiter),
        totalVolume,
        totalAmount,
        attendant,
        paymentMethod,
      },
      { new: true }
    );

    if (!sale) {
      return res.status(404).json({
        success: false,
        message: "Fuel sale not found",
      });
    }

    res.json({
      success: true,
      data: sale,
      message: "Fuel sale updated successfully",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Failed to update fuel sale",
      error: error.message,
    });
  }
});

// Delete fuel sale
router.delete("/:id", async (req, res) => {
  try {
    const sale = await FuelSale.findByIdAndDelete(req.params.id);

    if (!sale) {
      return res.status(404).json({
        success: false,
        message: "Fuel sale not found",
      });
    }

    res.json({
      success: true,
      message: "Fuel sale deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete fuel sale",
      error: error.message,
    });
  }
});

// Get sales statistics
router.get("/stats/dashboard", async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Today's stats
    const todaySales = await FuelSale.find({
      dateTime: {
        $gte: today,
        $lt: tomorrow,
      },
      status: "completed",
    });

    const totalSalesAmount = todaySales.reduce((sum, sale) => sum + sale.totalAmount, 0);
    const totalVolume = todaySales.reduce((sum, sale) => sum + sale.totalVolume, 0);
    const totalTransactions = todaySales.length;

    // Sales by fuel type
    const salesByFuelType = await FuelSale.aggregate([
      {
        $match: {
          dateTime: { $gte: today, $lt: tomorrow },
          status: "completed",
        },
      },
      {
        $group: {
          _id: "$fuelType",
          totalAmount: { $sum: "$totalAmount" },
          totalVolume: { $sum: "$totalVolume" },
          count: { $sum: 1 },
        },
      },
    ]);

    res.json({
      success: true,
      data: {
        totalSalesAmount: Math.round(totalSalesAmount * 100) / 100,
        totalVolume: Math.round(totalVolume * 100) / 100,
        totalTransactions,
        salesByFuelType,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch sales stats",
      error: error.message,
    });
  }
});

// Get sales by date range
router.get("/stats/range", async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: "Start date and end date are required",
      });
    }

    const sales = await FuelSale.find({
      dateTime: {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      },
      status: "completed",
    });

    const totalSalesAmount = sales.reduce((sum, sale) => sum + sale.totalAmount, 0);
    const totalVolume = sales.reduce((sum, sale) => sum + sale.totalVolume, 0);

    res.json({
      success: true,
      data: {
        totalSalesAmount: Math.round(totalSalesAmount * 100) / 100,
        totalVolume: Math.round(totalVolume * 100) / 100,
        totalTransactions: sales.length,
        sales,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch sales data",
      error: error.message,
    });
  }
});

export default router;