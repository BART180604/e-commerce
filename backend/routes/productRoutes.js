import express from 'express';
import { isAdmin, protect } from '../middleware/protect.js';
import { createProduct, deleteProduct, getAllProducts, getFeaturedProducts, getProductsByCategory, getRecommendedProducts, toggleFeatureProduct } from '../controllers/productContollers.js';

const router=express.Router();

router.get("/",protect,isAdmin,getAllProducts);
router.get("/featured",getFeaturedProducts);
router.get("/category/:category",getProductsByCategory);
router.get("/recommendations",getRecommendedProducts);
router.post("/",protect,isAdmin,createProduct);
router.patch("/:id",protect,isAdmin,toggleFeatureProduct);
router.delete("/:id",protect,isAdmin,deleteProduct);

export default router