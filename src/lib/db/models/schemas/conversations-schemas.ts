// This module defines Zod schemas for validating conversation payloads and database rows.
import { z } from "zod";

// This schema validates conversation payloads before they are stored in the database.
// Example use would be validating a conversation payload before creating or updating a conversation.
export const newConversationSchema = z.strictObject({
    reportId: z.number().int().positive().max(2147483647),
});

// This schema validates conversation rows returned from the database.
// This schema is used to validate conversation data retrieved from the database.
// Example use would be validating query results before returning them from a conversation model.
export const existingConversationSchema = newConversationSchema.extend({
    id: z.number().int().positive(),
    initiatorId: z.number().int().positive(),
    authorId: z.number().int().positive(),
    createdAt: z.coerce.date().transform((date) => date.toISOString()),
});

// This schema validates inbox conversation rows returned from the database.
// Example use would be validating inbox query results before returning them from a conversation model.
export const inboxConversationRowSchema = existingConversationSchema.extend({
    participantName: z.string().trim().min(1),
    reportName: z.string().nullable(),
});
