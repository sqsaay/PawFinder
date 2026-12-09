import type { ExistingMessage } from "@/lib/db/interfaces/messages";

// This union identifies why a conversation thread cannot be loaded or sent to.
// It differs from ThreadState because it describes one blocked reason, which can be used to explain why the thread is unavailable.
// Example use of this type is in message thread loading and sending UI, which displays why a thread is blocked.
export type ConversationThreadProblem =
    | "signed-out"
    | "not-found"
    | "unavailable"
    | "error";

// This union represents the state of a conversation message thread.
// It distinguishes loading, blocked, and ready states and carries their data.
// It differs from ConversationThreadProblem because it includes loading and message payload state, which describe the thread's current state rather than a single blocked reason.
// Example use of this type is in message thread loading and sending UI, which renders loading, blocked, or ready states.
export type ConversationThreadState =
    | { status: "loading" }
    | { status: "blocked"; reason: ConversationThreadProblem }
    | { status: "ready"; messages: ExistingMessage[] };
