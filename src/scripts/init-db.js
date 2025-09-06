import mongoose from "mongoose";
import dotenv from "dotenv";
import { FuelInventory } from "../models/fuel-inventory.js";
import { Employee } from "../models/employee.js";
import connectMongo from "../config/db.js";
import { FuelPrice } from "../models/fuel-price.js";

dotenv.config();

const initializeDatabase = async () => {
  try {
    console.log("Connecting to database...");
    await connectMongo();

    console.log("Initializing fuel inventory...");

    // Initialize fuel inventory with default values
    const fuelTypes = [
      {
        fuelType: "Petrol",
        currentStock: 8500,
        minThreshold: 2000,
        maxCapacity: 15000,
        status: "good",
      },
      {
        fuelType: "Diesel",
        currentStock: 1800,
        minThreshold: 2000,
        maxCapacity: 12000,
        status: "low",
      },
      {
        fuelType: "Premium",
        currentStock: 3200,
        minThreshold: 1500,
        maxCapacity: 8000,
        status: "good",
      },
    ];

    for (const fuel of fuelTypes) {
      await FuelInventory.findOneAndUpdate(
        { fuelType: fuel.fuelType },
        {
          ...fuel,
          lastUpdated: new Date(),
        },
        { upsert: true, new: true }
      );
    }

    console.log("Fuel inventory initialized successfully!");

    // Initialize sample employees if none exist
    const employeeCount = await Employee.countDocuments();

    if (employeeCount === 0) {
      console.log("Creating sample employees...");

      const sampleEmployees = [
        {
          name: "John Doe",
          email: "john.doe@fsms.com",
          phone: "+233244567890",
          address: "123 Main St, Accra",
          role: "Station Manager",
          department: "Management",
          dateJoined: new Date("2023-01-15"),
          status: "active",
          totalHours: 168,
          attendanceRate: 95.2,
        },
        {
          name: "Jane Smith",
          email: "jane.smith@fsms.com",
          phone: "+233244567891",
          address: "456 Oak Ave, Kumasi",
          role: "Pump Attendant",
          department: "Operations",
          dateJoined: new Date("2023-03-20"),
          status: "active",
          totalHours: 160,
          attendanceRate: 98.1,
        },
        {
          name: "Mike Johnson",
          email: "mike.johnson@fsms.com",
          phone: "+233244567892",
          address: "789 Pine Rd, Takoradi",
          role: "Cashier",
          department: "Operations",
          dateJoined: new Date("2023-06-10"),
          status: "active",
          totalHours: 152,
          attendanceRate: 91.2,
        },
        {
          name: "Sarah Wilson",
          email: "sarah.wilson@fsms.com",
          phone: "+233244567893",
          address: "321 Cedar St, Tema",
          role: "Supervisor",
          department: "Operations",
          dateJoined: new Date("2023-02-28"),
          status: "on_leave",
          totalHours: 144,
          attendanceRate: 89.5,
        },
      ];

      for (const emp of sampleEmployees) {
        const employee = new Employee(emp);
        await employee.save();
      }

      console.log("Sample employees created successfully!");

      const sampleFuelPrices = [
        {
          fuelType: "Petrol",
          price: 12.5,
          effectiveDate: new Date("2024-06-01"),
          isActive: true,
          updatedBy: "System",
          updatedById: null,
          notes: "Initial price setup",
        },
        {
          fuelType: "Diesel",
          price: 11.8,
          effectiveDate: new Date("2024-06-01"),
          isActive: true,
          updatedBy: "System",
          updatedById: null,
          notes: "Initial price setup",
        },
        {
          fuelType: "Premium",
          price: 13.9,
          effectiveDate: new Date("2024-06-01"),
          isActive: true,
          updatedBy: "System",
          updatedById: null,
          notes: "Initial price setup",
        },
      ];

      for (const price of sampleFuelPrices) {
        await FuelPrice.findOneAndUpdate(
          { fuelType: price.fuelType, effectiveDate: price.effectiveDate },
          price,
          { upsert: true, new: true }
        );
      }

      console.log("Sample fuel prices created successfully!");
    }

    console.log("Database initialization completed!");
    process.exit(0);
  } catch (error) {
    console.error("Database initialization failed:", error);
    process.exit(1);
  }
};

// Run the initialization if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  initializeDatabase();
}

export default initializeDatabase;
