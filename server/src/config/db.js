import mongoose from "mongoose";

export default async function connectDB() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing");
    }

    const connection = await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB connected successfully");

    console.log(`Database: ${connection.connection.name}`);

    return connection;
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);

    throw error;
  }
}
