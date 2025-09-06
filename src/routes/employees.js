import express from "express";
import { Employee } from "../models/employee.js";

const router = express.Router();

// Get all employees
router.get("/", async (req, res) => {
  try {
    const employees = await Employee.find({ isActive: true }).sort({ createdAt: -1 });
    res.json({
      success: true,
      data: employees,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch employees",
      error: error.message,
    });
  }
});

// Get active employees
router.get("/active", async (req, res) => {
  try {
    const activeEmployees = await Employee.find({ 
      isActive: true, 
      status: "active" 
    }).sort({ createdAt: -1 });
    res.json({
      success: true,
      data: activeEmployees,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch active employees",
      error: error.message,
    });
  }
});

// Get employee by ID
router.get("/:id", async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }
    res.json({
      success: true,
      data: employee,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch employee",
      error: error.message,
    });
  }
});

// Create new employee
router.post("/", async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      address,
      role,
      department,
      dateJoined,
    } = req.body;

    const employee = new Employee({
      name,
      email,
      phone,
      address,
      role,
      department,
      dateJoined,
      status: "active",
      totalHours: 0,
      attendanceRate: 0,
    });

    const savedEmployee = await employee.save();
    res.status(201).json({
      success: true,
      data: savedEmployee,
      message: "Employee created successfully",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Failed to create employee",
      error: error.message,
    });
  }
});

// Update employee
router.put("/:id", async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      address,
      role,
      department,
      dateJoined,
      status,
    } = req.body;

    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      {
        name,
        email,
        phone,
        address,
        role,
        department,
        dateJoined,
        status,
        date_updated: new Date(),
      },
      { new: true }
    );

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    res.json({
      success: true,
      data: employee,
      message: "Employee updated successfully",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Failed to update employee",
      error: error.message,
    });
  }
});

// Update employee status
router.patch("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;

    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      { status, date_updated: new Date() },
      { new: true }
    );

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    res.json({
      success: true,
      data: employee,
      message: "Employee status updated successfully",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Failed to update employee status",
      error: error.message,
    });
  }
});

// Delete employee (soft delete)
router.delete("/:id", async (req, res) => {
  try {
    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      { isActive: false, date_updated: new Date() },
      { new: true }
    );

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    res.json({
      success: true,
      message: "Employee deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete employee",
      error: error.message,
    });
  }
});

// Get employee stats
router.get("/stats/dashboard", async (req, res) => {
  try {
    const totalEmployees = await Employee.countDocuments({ isActive: true });
    const activeEmployees = await Employee.countDocuments({
      isActive: true,
      status: "active",
    });
    const onLeaveEmployees = await Employee.countDocuments({
      isActive: true,
      status: "on_leave",
    });

    res.json({
      success: true,
      data: {
        totalEmployees,
        activeEmployees,
        onLeaveEmployees,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch employee stats",
      error: error.message,
    });
  }
});

export default router;