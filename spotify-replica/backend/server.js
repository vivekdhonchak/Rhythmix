const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");

const songRoutes = require("./routes/songRoutes");
const youtubeRoutes = require("./routes/youtubeRoutes");

dotenv.config();

const app = express();


// Middleware
app.use(cors());
app.use(express.json());


// API routes
app.use("/api/songs", songRoutes);
app.use("/api/youtube", youtubeRoutes);


// Test route
app.get("/", (req, res) => {
  res.send("Spotify Backend is Running");
});


// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");

    app.listen(process.env.PORT || 5000, () => {
      console.log(
        `Server running on http://localhost:${process.env.PORT || 5000}`
      );
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error);
  });