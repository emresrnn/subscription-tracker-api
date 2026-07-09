import dns from "dns";
import mongoose from "mongoose";
import { DB_URI, NODE_ENV } from "../config/env.js";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

if(!DB_URI) {
  throw new Error("Please define the variable DB_URI in your environment");
}

const connectToDatabase = async () => {
  try {
    await mongoose.connect(DB_URI);

    console.log(`Connected to database in ${NODE_ENV} mode!`);
  }catch (error){
    console.error("Error connecting to database: ", error);
    process.exit(1);
  }
}

export default connectToDatabase;