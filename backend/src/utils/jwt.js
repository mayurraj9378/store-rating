const jwt = require("jsonwebtoken"); 
 
class JWTService { 
  static generateAccessToken(user) { 
    return jwt.sign( 
      { 
        id: user.id, 
        email: user.email, 
        role: user.role 
      }, 
      process.env.JWT_SECRET, 
      { expiresIn: "15m" } 
    ); 
  } 
 
  static generateRefreshToken(user) { 
    return jwt.sign( 
      { 
        id: user.id 
      }, 
      process.env.JWT_REFRESH_SECRET, 
      { expiresIn: "7d" } 
    ); 
  } 
 
  static verifyAccessToken(token) { 
    try { 
      return jwt.verify(token, process.env.JWT_SECRET); 
    } catch (error) { 
      return null; 
    } 
  } 
 
  static verifyRefreshToken(token) { 
    try { 
      return jwt.verify(token, process.env.JWT_REFRESH_SECRET); 
    } catch (error) { 
      return null; 
    } 
  } 
} 
 
module.exports = JWTService; 
