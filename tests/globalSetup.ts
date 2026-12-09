import { spawn, type ChildProcess } from "node:child_process";
import { createServer } from "node:net";
import path from "node:path";

let server: ChildProcess | null = null;

async function getAvailablePort(): Promise<number> {
    const listener = createServer();
    await new Promise<void>((resolve, reject) => {
        listener.once("error", reject);
        listener.listen(0, "127.0.0.1", resolve);
    });
    const address = listener.address();
    if (!address || typeof address === "string") {
        listener.close();
        throw new Error("Could not allocate a test server port.");
    }
    await new Promise<void>((resolve, reject) => {
        listener.close((error) => {
            if (error) reject(error);
            else resolve();
        });
    });
    return address.port;
}

async function waitForServer(port: number) {
    for (let attempt = 0; attempt < 60; attempt++) {
        if (server?.exitCode !== null) {
            throw new Error("Test server exited before becoming ready.");
        }
        try {
            const response = await fetch(
                `http://127.0.0.1:${port}/api/auth/session`,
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
    const port = await getAvailablePort();
    server = spawn(
        process.execPath,
        [
            path.join(
                process.cwd(),
                "node_modules",
                "next",
                "dist",
                "bin",
                "next",
            ),
            "start",
            "-p",
            String(port),
        ],
        {
            cwd: process.cwd(),
            env: {
                ...process.env,
                AUTH_TRUST_HOST: "true",
                NODE_ENV: "production",
            },
            stdio: ["ignore", "inherit", "inherit"],
        },
    );
    try {
        await waitForServer(port);
    } catch (error) {
        server.kill();
        server = null;
        throw error;
    }
    process.env.API_TEST_URL = `http://127.0.0.1:${port}`;
}

export async function teardown() {
    if (server) server.kill();
}
