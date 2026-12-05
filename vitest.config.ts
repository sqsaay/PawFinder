import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        fileParallelism: false,
        maxWorkers: 1,
        minWorkers: 1,
        include: ["tests/**/*.test.ts"],
        globalSetup: ["./tests/globalSetup.ts"],
    },
});
