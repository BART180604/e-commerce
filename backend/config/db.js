import mongoose from "mongoose";

export const connect_db = async()=>{

    try {
        const connect =await mongoose.connect(process.env.MONGODB_URI);
        console.log(`Mongo DB connected : ${connect.connection.host}`);
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
}