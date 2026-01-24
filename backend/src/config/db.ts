import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config(); 

const MONGO_URL = process.env.MONGO_URL;

export async function connectDB(): Promise<void> {
  if (!MONGO_URL) {
    console.error("ERRO: A variável MONGO_URL não foi definida no arquivo .env");
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGO_URL);
    console.log("MongoDB conectado");
  } catch (err) {
    console.error("Erro ao conectar no MongoDB", err);
    process.exit(1);
  }
}