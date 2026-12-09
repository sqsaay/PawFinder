import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
    resolve: {
        alias: {
            "@": fileURLToPath(new URL("./src", import.meta.url)),
        },
    },
    test: {
        fileParallelism: false,
        maxWorkers: 1,
        minWorkers: 1,
        include: ["tests/**/*.test.ts"],
        globalSetup: ["./tests/globalSetup.ts"],
    },
});
