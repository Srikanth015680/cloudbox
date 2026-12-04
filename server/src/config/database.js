
import mongoose from "mongoose";
import env from "./env.js";

const connectDatabase = async () => {
    try {
        const connection = await mongoose.connect(env.MONGODB_URI);

        console.log(`MongoDB connected: ${connection.connection.host}`);
        console.log(`Database name: ${connection.connection.name}`);

    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    }
};

export default connectDatabase;
