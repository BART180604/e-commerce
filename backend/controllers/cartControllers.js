
import asyncHandler from 'express-async-handler';
import Product from '../models/products.js';


export const addToCart=asyncHandler(async(req,res)=>{
    const {productId}=req.body;
    const user=req.user;
    //on souhaite verifier si le produit existe deja dans une certaine mesure dans le panier d'achat
    const existingItem=user.cartItems.find((item)=>item.product.id.toString()===productId);
    if(existingItem){
        //on incrémente de 1
        existingItem.quantity+=1;
    }else{
        user.cartItems.push({
            product:productId,
            quantity:1
        })
    };
    await user.save();
    res.json(user.cartItems);
});

//supression du produit entier quelque soit la quantité de la cart
export const removeAllFromCart=asyncHandler(async(req,res)=>{
    const {productId}=req.body;
    const user=req.user;
    if(!productId){
        user.cartItems=[];
    }else{
        //traduction literale:on veut une nouvelle liste de produit qui n'inclut pas le body request
        user.cartItems=user.cartItems.filter((item)=>item.product.id!==productId);
    };
    await user.save();
    res.json(user.cartItems);
});

//mis a jour de la quantité
export const updateQuantity=asyncHandler(async(req,res)=>{
    const {id:productId}= req.params;
    const {quantity}=req.body;
    const user=req.user;
    const existingItem=user.cartItems.find((item)=>item.product.id===productId);
    if(existingItem){
        if(existingItem.quantity===0){
            user.cartItems=user.cartItems.filter((item)=>item.product.id!==productId);
            await user.save();
            return res.json(user.cartItem)
        }
        existingItem.quantity=quantity;
        await user.save();
        res.json(cartItem);
    }else{
        res.status(404).json({success:false, message:"Product not found"})
    }
});

//recupérer le contenu du panier d'achat
export const getCartProducts=asyncHandler((async(req,res)=>{
    const user=req.user;
    const products=await Product.find({_id:{$in:user.cartItems}});

    //ajouter la quantité pour chaque produit trouver
    const cartItems=products.map(product=>{
        const item=user.cartItems.find(cartItem=>cartItem.product.id===product.id);
        return{...product.toJSON(),quantity:item.quantity}
    })
    res.json(cartItems)


}))