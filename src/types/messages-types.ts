// This interface defines the input required to create a message.
// This interface is to be used for representing the input data needed to create a message.
// Example use would be in a function that creates a message record from user-provided data.
export interface NewMessageInput {
    body: string;
}
// This interface defines a message with its ID, conversation ID, sender ID, and sent and read timestamps.
// This interface is to be used for representing a complete message record, including its ID, conversation ID, sender ID, and timestamps.
// Example use would be in a function that retrieves a complete message record from the database.
export interface ExistingMessage extends NewMessageInput {
    id: number;
    conversationId: number;
    senderId: number;
    sentAt: string;
    readAt: string | null;
    read: boolean;
}
