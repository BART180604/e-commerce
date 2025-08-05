import User from "../models/users.js";
import asyncHandler from 'express-async-handler';
import jwt from 'jsonwebtoken';
import { redis } from "../config/redis.js";


const generateTokens=async(userId)=>{
    const accessToken=jwt.sign({userId},process.env.ACCESS_TOKEN_SECRET,{expiresIn:"15m"});
    const refreshToken=jwt.sign({userId},process.env.REFRESH_TOKEN_SECRET,{expiresIn:"7d"});

    return({accessToken,refreshToken});
};

const storeRefreshToken=async(userId,refreshToken)=>{
    await redis.set(`refresh_token:${userId}`,refreshToken, "Ex", 7*24*60*60); //7j
};

const setCookies=async(res,accessToken,refreshToken)=>{
    res.cookie("accessToken",accessToken,{
        httpOnly:true, //previent contre les attaques xss
        secure:process.env.NODE_ENV==="production",
        sameSite:"strict",  //previent contre les attaques csrf (cross site request forgery) 
        maxAge:15*60*1000 , //15 minute

    });
    res.cookie("refreshToken",refreshToken,{
        httpOnly:true, //previent contre les attaques xss
        secure:process.env.NODE_ENV==="production",
        sameSite:"strict",  //previent contre les attaques csrf (cross site request forgery) 
        maxAge:7*24*60*60*1000 , //15 minute

    });
};

//l'inscription utilisateur

export const signup= asyncHandler(async(req,res)=>{

    const {name,email,password}=req.body;

    //verification des champs

    if(!name || !email || !password){
        throw new Error("tous les champs sont requis");
    };

    //véerification de la taille du mot de passe

    if(password?.lenght <6 ){
        throw new Error("le mot de passe doit contenir plus de 6 caractères")
    }

    //verification de l'email

    let user= await User.findOne({email});
    if (user){
        throw new Error("Un utlisateur est déja enrregistré avec cet email");
    }

    user=await User.create({
        name,
        email,
        password
    });

    //authication avec token access & refresh token

    const {accessToken,refreshToken}= await generateTokens(user._id);

    //sauvegarder refreshToken en redis
    await storeRefreshToken(user._id,refreshToken);

    //sauvegarder les tokens dans des cookies
    await setCookies(res,accessToken,refreshToken);

    
    

    res.status(201).json({
        success:true,
        message:"Utilisateur créé avec succès",
        user:{
            ...user._doc,
            password:undefined
        }
    });

});

//connexion
export const login=asyncHandler(async(req,res)=>{

    const {email,password}=req.body;
    //verification basique des champs
    if(!email || !password){
        throw new Error("Tous les champs sont requis");
    }
    //trouver l'utilisateur et verif du mot de pass

    let user=await User.findOne({email});
    if(!user){
        res.status(400);
        throw new Error ("Utilisateur introuvable");
    }

    //comparaison du mot dde passe
    if(user && (await user.comparePassword(password))){

        //authentication avec token access & refresh token

        const {accessToken,refreshToken}=await generateTokens(user._id);

        //sauvegarder refreshToken en redis
        await storeRefreshToken(user._id,refreshToken);

        //sauvegarder les tokens dans des cookies
        await setCookies(res,accessToken,refreshToken);

        //returner l'user

        res.json({
            success:true,
            message:"utilisateur connecté avec succès",
            user:{
                ...user._doc,
                password:undefined
            }
        })

    }else{
        res.status(401);
        throw new Error("Invalid credentials");
    }




});

//déconnexion

export const logout=asyncHandler(async(req,res)=>{
    const refreshToken=req.cookies.refreshToken;
    if(refreshToken){
        const decoded=jwt.verify(refreshToken,process.env.REFRESH_TOKEN_SECRET);
        await redis.del(`refresh_token: ${decoded.userId}`);

    }
    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");
});

//refresh token
 export const refreshToken=asyncHandler(async(req,res)=>{

    const refreshToken=req.cookies.refreshToken;

    if(!refreshToken){
        return res.status(401).json({message:"No refresh token provided"});

    }
    const decoded=jwt.verify(refreshToken,process.env.REFRESH_TOKEN_SECRET);
    const storedToken =await redis.get(`refresh_token: ${decoded.userId}`);

    if(storedToken !== refreshToken){
        return res.status(401).json({message:"Invalid refresh token"})
    }

    const accessToken= jwt.sign({userId:decoded.userId},process.env.ACCESS_TOKEN_SECRET,{expiresIn:"15m"});
    res.cookie("accessToken",accessToken,{
        httpOnly:true,
        sameSite:'strict',
        secure:process.env.NODE_DEV==='production',
        maxAge:15*60*1000
    });
    res.json({message:"Token refresh successfully"})
 })