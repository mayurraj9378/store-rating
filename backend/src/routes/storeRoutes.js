const express = require("express"); 
const StoreController = require("../controllers/storeController"); 
const authenticate = require("../middleware/auth"); 
const authorize = require("../middleware/role"); 
 
const router = express.Router(); 
 
// Public routes 
router.get("/", StoreController.getAllStores); 
router.get("/:id", StoreController.getStoreById); 
 
// Protected routes 
router.post("/", authenticate, authorize("owner", "admin"), StoreController.createStore); 
router.put("/:id", authenticate, StoreController.updateStore); 
router.delete("/:id", authenticate, StoreController.deleteStore); 
 
// Owner dashboard 
router.get("/owner/dashboard", authenticate, authorize("owner"), StoreController.getOwnerDashboard); 
 
module.exports = router; 
