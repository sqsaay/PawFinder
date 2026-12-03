import { spawn, type ChildProcess } from "node:child_process";

const port = 3000;
let server: ChildProcess | null = null;

async function waitForServer() {
    for (let attempt = 0; attempt < 60; attempt++) {
        try {
            const response = await fetch(
                `http://localhost:${port}/api/auth/session`,
            );
            if (response.ok) return;
        } catch (error) {
            if (error && !(error instanceof Error)) {
                throw error;
            }
        }
        await new Promise((resolve) => setTimeout(resolve, 250));
    }
    throw new Error("Test server did not become ready.");
}

export async function setup() {
    try {
        const existing = await fetch(
            `http://localhost:${port}/api/auth/session`,
        );
        if (existing.ok) {
            process.env.API_TEST_URL = `http://localhost:${port}`;
            return;
        }
    } catch (error) {
        if (error && !(error instanceof Error)) {
            throw error;
        }
    }

    const command = process.platform === "win32" ? "cmd.exe" : "npm";
    const args =
        process.platform === "win32"
            ? ["/d", "/c", "npm", "run", "start", "--", "-p", String(port)]
            : ["run", "start", "--", "-p", String(port)];
    server = spawn(command, args, {
        cwd: process.cwd(),
        stdio: ["ignore", "inherit", "inherit"],
    });
    await waitForServer();
    process.env.API_TEST_URL = `http://localhost:${port}`;
}

export async function teardown() {
    if (server) server.kill();
}
