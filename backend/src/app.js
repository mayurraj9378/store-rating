const express = require("express");
const cors = require("cors");
require("dotenv").config();
const { sequelize } = require("./models");

// Import routes
const authRoutes = require("./routes/authRoutes");
const storeRoutes = require("./routes/storeRoutes");
const ratingRoutes = require("./routes/ratings.routes");
const adminRoutes = require("./routes/admin.routes"); // ADD THIS

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use("/auth", authRoutes);
app.use("/stores", storeRoutes);
app.use("/ratings", ratingRoutes);
app.use("/admin", adminRoutes); // ADD THIS

// Test route
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to Store Rating API!",
    status: "Server is running",
    database: "SQLite",
    endpoints: {
      auth: {
        register: "POST /auth/register",
        login: "POST /auth/login",
        refresh: "POST /auth/refresh",
        logout: "POST /auth/logout",
        changePassword: "PUT /auth/change-password"
      },
      stores: {
        getAll: "GET /stores",
        getOne: "GET /stores/:id",
        create: "POST /stores (owner/admin only)",
        update: "PUT /stores/:id",
        delete: "DELETE /stores/:id",
        ownerDashboard: "GET /stores/owner/dashboard (owner only)"
      },
      ratings: {
        myRatings: "GET /ratings/my",
        submitRating: "POST /ratings",
        deleteRating: "DELETE /ratings/:id"
      },
      admin: {
        dashboardStats: "GET /admin/dashboard/stats",
        users: "GET /admin/users",
        createUser: "POST /admin/users",
        deleteUser: "DELETE /admin/users/:id",
        stores: "GET /admin/stores"
      }
    }
  });
});

// Health check with DB connection
app.get("/health", async (req, res) => {
  try {
    await sequelize.authenticate();
    res.json({
      status: "healthy",
      database: "connected",
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      status: "unhealthy",
      database: "disconnected",
      error: error.message
    });
  }
});

const PORT = 5000;

// Start server with database connection
const startServer = async () => {
  try {
    // Test database connection
    await sequelize.authenticate();
    console.log("✅ Database connected successfully");
    
    // Sync database WITHOUT altering
    try {
      await sequelize.sync({ alter: false });
      console.log("✅ Database tables synchronized (safe mode)");
    } catch (syncError) {
      console.warn("⚠️  Database sync warning:", syncError.message);
      console.log("⚠️  Continuing with existing tables...");
    }
    
    // Start server
    app.listen(PORT, () => {
      console.log("✅ Server running on http://localhost:" + PORT);
      console.log("📊 Health check: http://localhost:" + PORT + "/health");
      console.log("\n🔐 Auth endpoints:");
      console.log("   POST /auth/register - Register user");
      console.log("   POST /auth/login - Login user");
      console.log("   PUT /auth/change-password - Change password");
      console.log("\n🏪 Store endpoints:");
      console.log("   GET /stores - Get all stores (with search)");
      console.log("   POST /stores - Create store (owner/admin only)");
      console.log("   GET /stores/owner/dashboard - Owner dashboard");
      console.log("\n⭐ Rating endpoints:");
      console.log("   GET /ratings/my - Get user's ratings");
      console.log("   POST /ratings - Submit/update rating");
      console.log("   DELETE /ratings/:id - Delete rating");
      console.log("\n👑 Admin endpoints:");
      console.log("   GET  /admin/dashboard/stats - Dashboard statistics");
      console.log("   GET  /admin/users - Get all users with filters");
      console.log("   POST /admin/users - Create new user");
      console.log("   DELETE /admin/users/:id - Delete user");
      console.log("   GET  /admin/stores - Get all stores (admin view)");
      console.log("\n📌 Test Users:");
      console.log("   Normal User: test@example.com / Test@1234");
      console.log("   Store Owner: owner@example.com / Owner@1234");
      console.log("   Admin: admin@store.com / Admin@1234");
    });
  } catch (error) {
    console.error("❌ Unable to start server:", error.message);
    console.error("Error details:", error);
  }
};

startServer();