const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors"); // ✅ ADD THIS
require("dotenv").config();

const app = express();

// ✅ Middleware
app.use(cors()); // ✅ ADD THIS
app.use(express.json());
app.use("/uploads", express.static("uploads"));

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

// Routes
const authRoutes = require("./routes/authRoutes");
app.use("/api/auth", authRoutes);

const taskRoutes = require("./routes/taskRoutes");
app.use("/api/tasks", taskRoutes);

// Test route
app.get("/", (req, res) => {
  res.send("Server is running...");
});

// Start server
app.listen(5000, () => {
  console.log("Server running on port 5000");
});