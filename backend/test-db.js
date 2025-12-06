const { sequelize } = require("./src/models"); 
 
async function test() { 
  try { 
    console.log("Testing database connection..."); 
    await sequelize.authenticate(); 
    console.log("? Database connected successfully!"); 
    console.log("Creating tables..."); 
    await sequelize.sync({ force: false }); 
    console.log("? Tables created/verified!"); 
    process.exit(0); 
  } catch (error) { 
    console.error("? Error:", error.message); 
    process.exit(1); 
  } 
} 
 
test(); 
