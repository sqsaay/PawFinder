// This interface defines a persisted conversation record.
// It identifies participants and the report associated with the conversation.
// It differs from InboxConversation because it omits viewer display fields.
// Example use is when using database query and authorization operations.
export interface ExistingConversation {
    id: number;
    reportId: number;
    initiatorId: number;
    authorId: number;
    createdAt: string;
}

// This interface defines a conversation enriched for inbox display.
// It includes participant names and report names alongside conversation fields.
// It differs from ExistingConversation because it is viewer-friendly API state.
// Example use is when rendering inbox conversation lists.
export interface InboxConversation extends ExistingConversation {
    viewerId: number;
    participantName: string;
    reportName: string | null;
}

// This interface defines props for an account conversation page.
// It contains the conversation ID route parameter.
// It differs from ReportDetailsPageProps because it targets messaging.
// Example use is when loading a conversation thread.
export interface ConversationPageProps {
    params: Promise<{ conversationId: string }>;
}

