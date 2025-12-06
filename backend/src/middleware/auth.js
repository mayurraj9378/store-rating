const JWTService = require("../utils/jwt");
const { User } = require("../models");

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, message: "Access token is required" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = JWTService.verifyAccessToken(token);

    if (!decoded) {
      return res.status(401).json({ success: false, message: "Invalid or expired token" });
    }

    const user = await User.findByPk(decoded.id);
    if (!user) {
      return res.status(401).json({ success: false, message: "User not found" });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: "Authentication failed" });
  }
};

module.exports = authenticate;