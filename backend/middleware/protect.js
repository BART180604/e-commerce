
import  asyncHandler from 'express-async-handler';
import jwt  from 'jsonwebtoken';
import User from '../models/users.js';
export const protect=asyncHandler(async(req,res,next)=>{

    const accessToken=req.cookies.accessToken;
    if(!accessToken){
        res.status(401).json({success:false, message:"unauthorized-no access token provided"})
    };
    const decoded=jwt.verify(accessToken,process.env.ACCESS_TOKEN_SECRET);

    const user=await User.findById(decoded.userId).select("-password");
    if(!user){
        res.status(400).json({success:false,message:"Unauthorized-Invalid access token provided"})
    };
    req.user=user;

    next();




});

export const isAdmin=asyncHandler(async(req,res,next)=>{

    if(req.user?.role==='admin'){
        next();
    }else{
        return res.status(403).json({success:false, message:"Access denied- Admin only"});
    }
});