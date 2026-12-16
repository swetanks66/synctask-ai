import "dotenv/config";

import app from "./app.js";
import connectDB from "./config/db.js";

const PORT = process.env.PORT || 5001;

async function startServer() {
  try {
    // Connect to MongoDB first

    await connectDB();

    // Start Express after successful connection

    const server = app.listen(PORT, () => {
      console.log("--------------------------------");
      console.log("SyncTask AI Backend");
      console.log(`Server running on port ${PORT}`);
      console.log(`URL: http://localhost:${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV}`);
      console.log("--------------------------------");
    });

    server.on("error", (error) => {
      console.error("Server error:", error.message);
      process.exit(1);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);

    process.exit(1);
  }
}

startServer();
