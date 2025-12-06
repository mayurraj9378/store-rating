const { User } = require("../models");
const JWTService = require("../utils/jwt");

class AuthController {
  static async register(req, res) {
    try {
      console.log("Registration request body:", req.body);
      
      // Get data from request body
      const { name, email, password, role = "user" } = req.body;
      
      // Check if required fields are present
      if (!name || !email || !password) {
        return res.status(400).json({
          success: false,
          message: "Name, email and password are required"
        });
      }
      
      // Check if user already exists
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: "User already exists"
        });
      }
      
      // Create new user
      const user = await User.create({
        name,
        email,
        password,
        role
      });
      
      console.log("User created with ID:", user.id);
      
      // Generate JWT tokens
      const accessToken = JWTService.generateAccessToken(user);
      const refreshToken = JWTService.generateRefreshToken(user);
      
      // Send success response
      res.status(201).json({
        success: true,
        data: {
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
          },
          tokens: {
            access: accessToken,
            refresh: refreshToken
          }
        }
      });
      
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({
        success: false,
        message: "Registration failed",
        error: error.message
      });
    }
  }

    static async login(req, res) {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message: "Email and password are required"
        });
      }
      
      // Find user
      const user = await User.findOne({ where: { email } });
      if (!user) {
        return res.status(401).json({
          success: false,
          message: "Invalid credentials"
        });
      }
      
      // Check password
      const bcrypt = require("bcrypt");
      const isValidPassword = await bcrypt.compare(password, user.password);
      
      if (!isValidPassword) {
        return res.status(401).json({
          success: false,
          message: "Invalid credentials"
        });
      }
      
      // Generate tokens
      const accessToken = JWTService.generateAccessToken(user);
      const refreshToken = JWTService.generateRefreshToken(user);
      
      res.json({
        success: true,
        data: {
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
          },
          tokens: {
            access: accessToken,
            refresh: refreshToken
          }
        }
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({
        success: false,
        message: "Login failed",
        error: error.message
      });
    }
  }

  static async refresh(req, res) {
    res.json({ message: "Refresh endpoint" });
  }

  static async logout(req, res) {
    res.json({ message: "Logout endpoint" });
  }
}

module.exports = AuthController;