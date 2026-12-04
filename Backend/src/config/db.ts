import mongoose from "mongoose";
import "dotenv/config";

let connectionPromise: Promise<typeof mongoose> | null = null;

const connectDB = async (): Promise<void> => {
    if (mongoose.connection.readyState === 1) return;
    if (mongoose.connection.readyState === 0 || mongoose.connection.readyState === 3) {
        connectionPromise = null;
    }

    const uri = process.env.MONGODB_URI?.trim();
    if (!uri) {
        throw new Error("MONGODB_URI is not configured.");
    }

    if (!connectionPromise) {
        connectionPromise = mongoose.connect(uri, { maxPoolSize: 5 }).catch((error: unknown) => {
            connectionPromise = null;
            throw error;
        });
    }

    await connectionPromise;
};

export default connectDB;
