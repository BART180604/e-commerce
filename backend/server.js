import express from 'express';
import userRoutes from "../backend/routes/userRoutes.js"
import productRoutes from "../backend/routes/productRoutes.js"
import cartRoutes from "../backend/routes/cartRoutes.js"
import couponRoutes from "../backend/routes/couponRoutes.js"
import paymentRoutes from "../backend/routes/paymentRoutes.js"
import dotenv from "dotenv";
import { connect_db } from './config/db.js';
import cookieParser from 'cookie-parser';
import cors from "cors";
dotenv.config();

const app= express();
//middleware pour le parsing des donnés json
app.use(express.json());
//gestion des cookies
app.use(cookieParser());
//les communication api
app.use(cors({
    origin:"http://localhost:5173",
    withCredentialis:true
}));
//les routes
app.use("/api/user",userRoutes);
app.use("/api/product",productRoutes);
app.use("/api/cart",cartRoutes);
app.use("/api/coupons",couponRoutes);
app.use("/api/payments",paymentRoutes);
const port =process.env.PORT

app.listen(port , ()=>{
    console.log(`Server en écoute sur le port ${port}`);
    connect_db()
})