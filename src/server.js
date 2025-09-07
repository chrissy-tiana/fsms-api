import express from "express";
import cors from "cors";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import connectMongo from "./config/db.js";
import authRoutes from "./routes/auth.js";
import employeeRoutes from "./routes/employees.js";
import fuelSalesRoutes from "./routes/fuel-sales.js";
import inventoryRoutes from "./routes/inventory.js";
import reportsRoutes from "./routes/reports.js";
import fuelPricesRoutes from "./routes/fuel-prices.js";
import usersRoutes from "./routes/users.js";
import { notFound, errorHandler } from "./middleware/error.js";
dotenv.config();

const PORT = process.env.PORT || 3002;

const app = express();

connectMongo();

// Allow credentials and restrict origin for CORS
const allowedOrigins = [
  process.env.CLIENT_ORIGIN,
  "http://localhost:3000"
].filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (like mobile apps or Postman)
      if (!origin) return callback(null, true);
      
      if (allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
  })
);

app.use(express.json());
app.use(morgan("dev"));
app.use(cookieParser());

app.get("/", (req, res) => {
  res.json({ message: "fsms-api working" });
});

app.use("/api/auth", authRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/fuel-sales", fuelSalesRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/reports", reportsRoutes);
app.use("/api/fuel-prices", fuelPricesRoutes);
app.use("/api/users", usersRoutes);

// 404 and error handlers
app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server is running on port http://localhost:${PORT}`);
});
