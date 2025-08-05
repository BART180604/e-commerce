import Coupon from "../models/coupons";
import { asyncHandler } from 'express-async-handler';

export const getCoupon=asyncHandler(async(req,res)=>{
    const user=req.user
    const coupon= await Coupon.findOne({userId:user._id,isActive:true});
    res.json(coupon || null);
});

//faire valider le coupon
export const validateCoupon=asyncHandler(async(req,res)=>{
    const user=req.user;
    const {code}=req.body;
    const coupon=await Coupon.findOne({userId:user._id,code:code,isActive:true});
    if(!coupon){
        return res.status(404).json({message:"Coupon not found"});
    }

    if(coupon.expirationDate>new Date()){
        coupon.isActive=false;
        await coupon.save();
        return res.status(404).json({message:"Coupon expired"})
    }

    res.json({
        message:"Coupon is valid",
        code:coupon.code,
        discountPercentage:coupon.discountPercentage
    })
})