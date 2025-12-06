const { User } = require("./src/models"); 
 
async function test() { 
  try { 
    console.log("Testing User model validation..."); 
 
    // Test 1: Short name 
    const user1 = await User.build({ 
      name: "John", 
      email: "testmodel1@example.com", 
      password: "Test123", 
      role: "user" 
    }); 
    await user1.validate(); 
    console.log("? Short name validation passed"); 
 
    // Test 2: Long name 
    const user2 = await User.build({ 
      name: "John Michael Christopher Smith", 
      email: "testmodel2@example.com", 
      password: "Test123", 
      role: "user" 
    }); 
    await user2.validate(); 
    console.log("? Long name validation passed"); 
 
    console.log("?? All validations passed!"); 
    process.exit(0); 
  } catch (error) { 
    console.error("? Validation error:", error.message); 
    console.error("Error details:", error.errors); 
    process.exit(1); 
  } 
} 
 
test(); 
