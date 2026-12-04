
// This interface defines a conversation with its ID, report ID, initiator ID, author ID, and creation timestamp.
// This interface is to be used for representing a complete conversation record, including its ID, report ID, initiator ID, author ID, and creation timestamp.
// Example use would be in a function that retrieves a complete conversation record from the database.
export interface ExistingConversation {
    id: number;
    reportId: number;
    initiatorId: number;
    authorId: number;
    createdAt: string;
}

export interface InboxConversation extends ExistingConversation {
    viewerId: number;
    participantName: string;
    reportName: string | null;
}
