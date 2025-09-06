import express from "express";
import { FuelSale } from "../models/fuel-sale.js";
import { Employee } from "../models/employee.js";
import { FuelInventory } from "../models/fuel-inventory.js";
import { StockReceipt } from "../models/stock-receipt.js";

const router = express.Router();

// Daily sales report
router.get("/daily-sales", async (req, res) => {
  try {
    const { date } = req.query;
    
    if (!date) {
      return res.status(400).json({
        success: false,
        message: "Date parameter is required",
      });
    }

    const targetDate = new Date(date);
    const nextDate = new Date(targetDate);
    nextDate.setDate(nextDate.getDate() + 1);

    // Get all sales for the day
    const sales = await FuelSale.find({
      dateTime: { $gte: targetDate, $lt: nextDate },
      status: "completed",
    }).sort({ dateTime: 1 });

    // Aggregate data
    const summary = {
      totalSales: sales.reduce((sum, sale) => sum + sale.totalAmount, 0),
      totalVolume: sales.reduce((sum, sale) => sum + sale.totalVolume, 0),
      totalTransactions: sales.length,
    };

    // Sales by fuel type
    const salesByFuelType = {};
    const volumeByFuelType = {};

    sales.forEach(sale => {
      salesByFuelType[sale.fuelType] = (salesByFuelType[sale.fuelType] || 0) + sale.totalAmount;
      volumeByFuelType[sale.fuelType] = (volumeByFuelType[sale.fuelType] || 0) + sale.totalVolume;
    });

    // Sales by attendant
    const salesByAttendant = {};
    sales.forEach(sale => {
      salesByAttendant[sale.attendant] = (salesByAttendant[sale.attendant] || 0) + sale.totalAmount;
    });

    // Sales by pump
    const salesByPump = {};
    sales.forEach(sale => {
      salesByPump[sale.pumpNumber] = (salesByPump[sale.pumpNumber] || 0) + sale.totalAmount;
    });

    res.json({
      success: true,
      data: {
        date: targetDate.toISOString().split('T')[0],
        summary,
        salesByFuelType,
        volumeByFuelType,
        salesByAttendant,
        salesByPump,
        transactions: sales,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to generate daily sales report",
      error: error.message,
    });
  }
});

// Monthly sales report
router.get("/monthly-sales", async (req, res) => {
  try {
    const { year, month } = req.query;
    
    if (!year || !month) {
      return res.status(400).json({
        success: false,
        message: "Year and month parameters are required",
      });
    }

    const startDate = new Date(parseInt(year), parseInt(month) - 1, 1);
    const endDate = new Date(parseInt(year), parseInt(month), 0, 23, 59, 59);

    const sales = await FuelSale.find({
      dateTime: { $gte: startDate, $lte: endDate },
      status: "completed",
    });

    // Daily breakdown
    const dailyBreakdown = {};
    sales.forEach(sale => {
      const day = sale.dateTime.getDate();
      if (!dailyBreakdown[day]) {
        dailyBreakdown[day] = {
          totalSales: 0,
          totalVolume: 0,
          transactions: 0,
        };
      }
      dailyBreakdown[day].totalSales += sale.totalAmount;
      dailyBreakdown[day].totalVolume += sale.totalVolume;
      dailyBreakdown[day].transactions += 1;
    });

    const summary = {
      totalSales: sales.reduce((sum, sale) => sum + sale.totalAmount, 0),
      totalVolume: sales.reduce((sum, sale) => sum + sale.totalVolume, 0),
      totalTransactions: sales.length,
    };

    res.json({
      success: true,
      data: {
        period: `${year}-${String(month).padStart(2, '0')}`,
        summary,
        dailyBreakdown,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to generate monthly sales report",
      error: error.message,
    });
  }
});

// Inventory report
router.get("/inventory", async (req, res) => {
  try {
    const inventory = await FuelInventory.find();
    const recentStockReceipts = await StockReceipt.find()
      .sort({ date: -1 })
      .limit(20);

    // Calculate total value and stock levels
    const summary = {
      totalValue: inventory.reduce((sum, item) => sum + (item.currentStock * 6.5), 0),
      totalStock: inventory.reduce((sum, item) => sum + item.currentStock, 0),
      lowStockItems: inventory.filter(item => item.status === "low").length,
      totalFuelTypes: inventory.length,
    };

    // Stock receipts summary for the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentReceipts = await StockReceipt.find({
      date: { $gte: thirtyDaysAgo },
    });

    const stockReceiptsSummary = {
      totalReceived: recentReceipts.reduce((sum, receipt) => sum + receipt.quantity, 0),
      receiptCount: recentReceipts.length,
    };

    res.json({
      success: true,
      data: {
        summary,
        inventory,
        stockReceiptsSummary,
        recentStockReceipts,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to generate inventory report",
      error: error.message,
    });
  }
});

// Employee performance report
router.get("/employee-performance", async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: "Start date and end date are required",
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    // Get all employees
    const employees = await Employee.find({ isActive: true });

    // Get sales data for the period
    const sales = await FuelSale.find({
      dateTime: { $gte: start, $lte: end },
      status: "completed",
    });

    // Calculate performance metrics for each employee
    const employeePerformance = employees.map(employee => {
      const employeeSales = sales.filter(sale => 
        sale.attendant === employee.name || sale.attendantId?.toString() === employee._id.toString()
      );

      const totalSales = employeeSales.reduce((sum, sale) => sum + sale.totalAmount, 0);
      const totalVolume = employeeSales.reduce((sum, sale) => sum + sale.totalVolume, 0);

      return {
        employee: {
          id: employee._id,
          name: employee.name,
          role: employee.role,
          department: employee.department,
        },
        metrics: {
          totalSales: Math.round(totalSales * 100) / 100,
          totalVolume: Math.round(totalVolume * 100) / 100,
          totalTransactions: employeeSales.length,
          averageTransactionValue: employeeSales.length > 0 
            ? Math.round((totalSales / employeeSales.length) * 100) / 100 
            : 0,
        },
      };
    });

    // Sort by total sales descending
    employeePerformance.sort((a, b) => b.metrics.totalSales - a.metrics.totalSales);

    res.json({
      success: true,
      data: {
        period: { startDate, endDate },
        employeePerformance,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to generate employee performance report",
      error: error.message,
    });
  }
});

// Financial summary report - simplified to only use fuel sales
router.get("/financial-summary", async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const start = startDate ? new Date(startDate) : new Date();
    const end = endDate ? new Date(endDate) : new Date();
    
    // Default to today if no dates provided
    if (!startDate && !endDate) {
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
    }

    // Get fuel sales revenue
    const fuelSales = await FuelSale.find({
      dateTime: { $gte: start, $lte: end },
      status: "completed",
    });

    const totalIncome = fuelSales.reduce((sum, sale) => sum + sale.totalAmount, 0);
    
    // For now, expenses are 0 since financial transactions were removed
    const totalExpenses = 0;
    const netIncome = totalIncome - totalExpenses;

    res.json({
      success: true,
      data: {
        period: { startDate: start.toISOString(), endDate: end.toISOString() },
        summary: {
          income: Math.round(totalIncome * 100) / 100,
          expenses: Math.round(totalExpenses * 100) / 100,
          netIncome: Math.round(netIncome * 100) / 100,
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to generate financial summary",
      error: error.message,
    });
  }
});

// Dashboard overview report
router.get("/dashboard-overview", async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Today's sales
    const todaySales = await FuelSale.find({
      dateTime: { $gte: today, $lt: tomorrow },
      status: "completed",
    });

    // Active employees
    const activeEmployees = await Employee.countDocuments({
      isActive: true,
      status: "active",
    });

    // Low stock alerts
    const lowStockItems = await FuelInventory.countDocuments({ status: "low" });


    const summary = {
      todaySales: {
        revenue: Math.round(todaySales.reduce((sum, sale) => sum + sale.totalAmount, 0) * 100) / 100,
        volume: Math.round(todaySales.reduce((sum, sale) => sum + sale.totalVolume, 0) * 100) / 100,
        transactions: todaySales.length,
      },
      activeEmployees,
      lowStockItems,
    };

    res.json({
      success: true,
      data: summary,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to generate dashboard overview",
      error: error.message,
    });
  }
});

// Get income for a specific period
router.get("/income", async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const start = startDate ? new Date(startDate) : new Date();
    const end = endDate ? new Date(endDate) : new Date();
    
    // Default to today if no dates provided
    if (!startDate && !endDate) {
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
    }

    const fuelSales = await FuelSale.find({
      dateTime: { $gte: start, $lte: end },
      status: "completed",
    });

    const totalIncome = fuelSales.reduce((sum, sale) => sum + sale.totalAmount, 0);

    res.json({
      success: true,
      data: {
        income: Math.round(totalIncome * 100) / 100,
        period: { startDate: start.toISOString(), endDate: end.toISOString() },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch income",
      error: error.message,
    });
  }
});

// Get expenses for a specific period
router.get("/expenses", async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const start = startDate ? new Date(startDate) : new Date();
    const end = endDate ? new Date(endDate) : new Date();
    
    // Default to today if no dates provided
    if (!startDate && !endDate) {
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
    }

    // For now, expenses are 0 since financial transactions were removed
    const totalExpenses = 0;

    res.json({
      success: true,
      data: {
        expenses: totalExpenses,
        period: { startDate: start.toISOString(), endDate: end.toISOString() },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch expenses",
      error: error.message,
    });
  }
});

// Get net income for a specific period
router.get("/net-income", async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const start = startDate ? new Date(startDate) : new Date();
    const end = endDate ? new Date(endDate) : new Date();
    
    // Default to today if no dates provided
    if (!startDate && !endDate) {
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
    }

    const fuelSales = await FuelSale.find({
      dateTime: { $gte: start, $lte: end },
      status: "completed",
    });

    const totalIncome = fuelSales.reduce((sum, sale) => sum + sale.totalAmount, 0);
    const totalExpenses = 0; // For now, expenses are 0
    const netIncome = totalIncome - totalExpenses;

    res.json({
      success: true,
      data: {
        income: Math.round(totalIncome * 100) / 100,
        expenses: totalExpenses,
        netIncome: Math.round(netIncome * 100) / 100,
        period: { startDate: start.toISOString(), endDate: end.toISOString() },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch net income",
      error: error.message,
    });
  }
});

export default router;