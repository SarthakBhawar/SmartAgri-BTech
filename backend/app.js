const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");

dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Security Headers Middleware
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

// CORS Configuration
const allowedOrigins = (process.env.ALLOWED_ORIGINS || "http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173").split(",");
app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV !== 'production') {
      callback(null, true);
    } else {
      callback(new Error('CORS Policy: Access denied.'));
    }
  },
  credentials: true
}));

app.use(express.json({ limit: "10mb" }));

// Root Status Check
app.get("/", (req, res) => {
  res.send("SmartAgri Server is running and MongoDB is connected!");
});

// API Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/admin", require("./routes/adminRoutes")); // STRICT ADMIN ONLY PREFIX
app.use("/api/schemes", require("./routes/schemeRoutes"));
app.use("/api/weather", require("./routes/weatherRoutes"));
app.use("/api/market", require("./routes/marketRoutes"));
app.use("/api/mandi-prices", require("./routes/marketRoutes"));
app.use("/api/youtube", require("./routes/youtubeRoutes"));
app.use("/api/advisor", require("./routes/advisorRoutes"));
app.use("/api/disease", require("./routes/diseaseRoutes"));
app.use("/api/ai", require("./routes/aiRoutes"));

// Global 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Resource not found." });
});

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});