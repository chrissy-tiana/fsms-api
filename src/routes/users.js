import express from "express";
import {
  getAllUsers,
  getUserById,
  updateUserStatus,
  deleteUser,
} from "../controllers/users.js";
// import { authenticate as protect, authorize } from "../middleware/auth.js";

const router = express.Router();

// router.use(protect);

router.get("/", getAllUsers);
router.get("/:id", getUserById);
router.patch("/:id/status", updateUserStatus);
router.delete("/:id", deleteUser);

export default router;
