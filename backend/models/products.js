import mongoose from "mongoose"


const productSchema= new mongoose.Schema({
    name:{
        type:String,
        required:[true,"un nom est requis pour le produit"]
    },
    description:{
        type:String,
        default:""
    },
    price:{
        type:Number,
        min:0,
        required:[true, "veuillez renseigner un prix pour ce produit"]
    },
    image:{
        type:String,
        required:[true,"Une image est attendue"]
    },
    category:{
        type:String,
        required:true
    },
    isFeatured:{
        type:Boolean,
        default:false
    }
},{timestamp:true});

const Product= mongoose.model("Product",productSchema);
export default Product