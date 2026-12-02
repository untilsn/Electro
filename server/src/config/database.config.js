import mongoose from "mongoose";
import dns from "dns";
import config from "./env.config.js";

// Set DNS servers thêm dòng này vào đầu file database.config.js
dns.setServers(["8.8.8.8", "8.8.4.4", "1.1.1.1"]);

const connectDB = async () => {
  try {
    await mongoose.connect(config.MONGO_DB);
    console.log("Connect to database success!");
  } catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1);
  }
};

export default connectDB;
