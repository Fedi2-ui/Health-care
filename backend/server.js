import dotenv from "dotenv";
import app from "./src/app.js";
import { connectDatabase } from "./src/config/database.js";
import { seedInitialData } from "./src/services/seed.service.js";

dotenv.config();

const port = process.env.PORT || 3000;

async function startServer() {
    await connectDatabase();
    await seedInitialData();
    app.listen(port, () => {
        console.log(`MindCare server listening on port ${port}`);
    });
}

startServer().catch((error) => {
    console.error("Unable to start server:", error.message);
    process.exit(1);
});
