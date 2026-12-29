require("dotenv").config({ quiet: true }); // loads MONGO_URI and PORT from .env (local runs only)
const mongoose = require("mongoose");
const app = require("./app");

const PORT = process.env.PORT || 5000; // Railway sets PORT itself
const HOST = "0.0.0.0"; // accept requests from outside the container, not only localhost

// ----- Connect to MongoDB first, then start the server -----
async function start() {
  if (!process.env.MONGO_URI) {
    console.error("MONGO_URI is missing. Set it in .env locally, or in the Variables tab on Railway.");
    process.exit(1);
  }

  try {
    // dbName picks the database, even if the link has nothing after ".net/"
    await mongoose.connect(process.env.MONGO_URI, { dbName: "coursesDB" });
    console.log(`Connected to MongoDB (database: ${mongoose.connection.name})`);

    app.listen(PORT, HOST, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error("Could not connect to MongoDB:", err.message);
    console.error("Check MONGO_URI, and if you use Atlas, that your IP is allowed under Network Access.");
    process.exit(1);
  }
}

start();
