import type { InboxConversation } from "@/lib/db/interfaces/conversations";

// This union represents inbox loading and data states.
// It distinguishes status feedback from a ready conversation list.
// It differs from InboxConversation because it is UI state rather than a conversation record, which represents a single inbox conversation.
// Example use of this type is in inbox loading UI, which renders loading, signed-out, unavailable, error, or ready states.
export type ConversationInboxState =
    | { status: "loading" | "signed-out" | "unavailable" | "error" }
    | { status: "ready"; conversations: InboxConversation[] };
