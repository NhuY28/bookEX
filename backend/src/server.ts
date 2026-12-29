import "dotenv/config";
import app from "./app";
import prisma from "./config/database";

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

const gracefulShutdown = async () => {
  console.log("\nStopping server safely...");
  server.close(async () => {
    console.log("HTTP Server closed.");
    await prisma.$disconnect();
    console.log("Prisma Database connection closed.");
    process.exit(0);
  });
};

process.on("SIGINT", gracefulShutdown);
process.on("SIGTERM", gracefulShutdown);
