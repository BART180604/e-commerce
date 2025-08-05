import express from "express";
import { protect } from "../middleware/protect.js";
import { addToCart, getCartProducts, removeAllFromCart, updateQuantity } from "../controllers/cartControllers.js";

const router=express.Router();
router.get("/",protect,getCartProducts);
router.post("/",protect,addToCart);
router.delete("/",protect,removeAllFromCart);
router.put("/:id",protect,updateQuantity);


export default router;