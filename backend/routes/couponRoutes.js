import express from "express";
import { protect } from "../middleware/protect";
import { getCoupon, validateCoupon } from "../controllers/couponControllers";

const router=express.Router();

router.get("/",protect,getCoupon);
router.post("/",protect,validateCoupon);

export default router;