import mongoose from "mongoose";

const connectDB = async () => {
    try {
        mongoose.connection.on("connected", async () => {
            console.log("MongoDB connected");
        })

        if (!process.env.MONGODB_URI) {
            throw new Error("Missing MONGODB_URI environment variable");
        }

        await mongoose.connect(process.env.MONGODB_URI!);
    } catch (error: any) {
        console.log(error);
        process.exit(1);
    }
}

export default connectDB;