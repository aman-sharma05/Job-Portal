import { createApp, installErrorHandlers } from "./app.js";
import { connectDatabase, disconnectDatabase } from "./config/database.js";
import { config } from "./config/env.js";
const startServer = async () => {
    await connectDatabase();
    const app = createApp();
    installErrorHandlers(app);
    const server = app.listen(config.port, () => {
        console.log(`API server listening on port ${config.port}.`);
    });
    const shutdown = (signal) => {
        console.log(`${signal} received; closing server.`);
        server.close(() => {
            void disconnectDatabase()
                .then(() => process.exit(0))
                .catch((error) => {
                console.error("Failed to close database connection:", error);
                process.exit(1);
            });
        });
    };
    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
};
startServer().catch((error) => {
    console.error("Backend startup failed:", error);
    process.exit(1);
});
//# sourceMappingURL=server.js.map