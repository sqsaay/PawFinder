// This interface defines a message submitted to a conversation.
// It contains only the pending message body.
// It differs from ExistingMessage because it omits conversation and database metadata.
// Example use is when validating a message before it is inserted.
export interface NewMessage {
    body: string;
}

// This interface defines a persisted message returned from the database.
// It includes sender, conversation, timestamp, and read-state fields.
// It differs from NewMessage because it represents stored message data.
// Example use is when rendering a conversation thread.
export interface ExistingMessage extends NewMessage {
    id: number;
    conversationId: number;
    senderId: number;
    sentAt: string;
    readAt: string | null;
    read: boolean;
}

