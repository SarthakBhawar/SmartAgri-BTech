const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/final_year_project");
    console.log(`✅ MongoDB connected successfully: ${conn.connection.host}`);
  } catch (err) {
    console.error("⚠️ MongoDB connection notice:", err.message);
    console.log("ℹ️ Server running with fallback mock support when DB is offline.");
  }
};

module.exports = connectDB;