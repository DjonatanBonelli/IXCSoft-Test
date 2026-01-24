import mongoose from "mongoose";

const MONGO_URL = process.env.MONGO_URL;

export async function connectDB(): Promise<void> {
  try {
    await mongoose.connect(MONGO_URL);
    console.log("MongoDB conectado");
  } catch (err) {
    console.error("Erro ao conectar no MongoDB", err);
    process.exit(1);
  }
}
