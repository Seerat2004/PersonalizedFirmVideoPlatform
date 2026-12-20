const express = require("express");
const cors = require("cors");
const pool = require("./config/db");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const firmRoutes = require("./routes/firmRoutes");
const generateRoutes = require("./routes/generateRoutes");

// connecting swagger
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./config/swagger");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use("/api/generate", generateRoutes);

// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/firms", firmRoutes);

app.get("/", (req, res) => {
  res.send("Personalized Firm Video Platform API is running!");
});

app.get("/test-db", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.json({
      message: "Database connected successfully!",
      databaseTime: result.rows[0].now,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Database connection failed",
    });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
