
import  asyncHandler from 'express-async-handler';
import Product from '../models/products.js';
import { redis } from '../config/redis.js';
import cloudinary from '../config/cloudinary.js';

export const getAllProducts=asyncHandler(async(req,res)=>{
    const products =await Product.find({});
    res.json({products})
});

export const getFeaturedProducts=asyncHandler(async(req,res)=>{

    let featuredProducts=await redis.get("featured_Products");
    if(featuredProducts){
        return res.json(JSON.parse(featuredProducts));
    };

    //si absent de redis on fetch depuis la base de donné
    featuredProducts=await Product.find({isFeatured:true}).lean();
    if(!featuredProducts){
        return res.status(404).json({message:"No featured products found"});
    };

    //storer dans le redis pour un accès rapide aux produis en vedette

    await redis.set("featured_Products ",JSON.stringify(featuredProducts));

    res.json(featuredProducts)

});

export const createProduct=asyncHandler(async(req,res)=>{
    const {name,description,price,category}=req.body;
    const image= req.file;
    let cloudinaryResponse=null;

    if(!image){
        throw new Error("Veuillez renseiller une image pour ce produit")
    }

    const buffer= image.buffer;
    const base64=`data:${image.mimetype};base64,${buffer.toString("base64")}`;

    cloudinaryResponse=await cloudinary.uploader.upload(base64,{
        folder:'products',
        ressource_type:'image',
        crop:'scale'
    });

    const product=await Product.create({
        name,
        description,
        price,
        image:cloudinaryResponse?.secure_url? cloudinaryResponse.secure_url: "",
        category
    });

    res.status(201).json({
        success:true,
        message:"Product created successfully",
        product
    });



});

export const deleteProduct=asyncHandler(async()=>{

    const product =await Product.findById(req.params.id);
    if(!product){
        res.status(404).json({success:false,message:"Product not found"})
    }

    //supprimer l'image de cloudinary si le produit est trouvé
    if(product.image){

        const publicId=product.image.split("/").pop().split(".")[0];
        try {
            await cloudinary.uploader.destroy(`products/${publicId}`);
            console.log("Image deleted fom cloudinary")
        } catch (error) {
            console.log("Error deleting image from cloudinary",error)
        }

    };

    await Product.findByIdAndDelete(req.params.id);
    res.json({success:true,message:"Product deleted duccessfully"})
    
});

export const getRecommendedProducts=asyncHandler(async(req,res)=>{

    const products=await Product.aggregate([
        {
            $sample:{size:5}
        },
        {
            $project:{
                _id:1,
                name:1,
                description:1,
                image:1,
                price:1
            }
        }
    ]);
    res.json(products);
});

//produits par category
export const getProductsByCategory=asyncHandler(async(req,res)=>{
    const category = req.params;
    const products= await Product.find({category});
    res.json(products);
});

export const toggleFeatureProduct=asyncHandler(async(req,res)=>{
    const product =await Product.findById(req.params.id);
    if(product){
        product.isFeatured= !product.isFeatured;
        const updatedProduct=await product.save();
        await updateFeaturedProductsCache();
        res.json(updatedProduct);
   }else{
    res.status(404).json({message:"Product not found"})
   }
});

//storer dans le redis featured product
async function updateFeaturedProductsCache(){
    try {
        const featuredProducts=await Product.find({isFeatured:true}).lean();
        await redis.set("featured_products",JSON.stringify(featuredProducts))
    } catch (error) {
        console.log("Error at update cache function",error);
    }
}