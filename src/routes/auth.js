import express from "express";
import { Login, Register, Logout, GetProfile, UpdateProfile, ChangePassword } from "../controllers/auth.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

router.post("/login", Login);
router.post("/register", Register);
router.post("/logout", Logout);
router.get("/profile", authenticate, GetProfile);
router.put("/profile", authenticate, UpdateProfile);
router.post("/change-password", authenticate, ChangePassword);

export default router;
