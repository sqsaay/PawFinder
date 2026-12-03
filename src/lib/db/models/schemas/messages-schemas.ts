// This module defines Zod schemas for validating message payloads and database rows.
import { z } from "zod";

// This schema validates message payloads before they are stored in the database.
// Example use would be validating a message payload before creating or updating a message.
export const newMessageSchema = z.strictObject({
    body: z.string().trim().min(1),
});

// This schema validates message rows returned from the database.
// This schema is used to validate message data retrieved from the database.
// Example use would be validating query results before returning them from a message model.
export const existingMessageSchema = newMessageSchema
    .extend({
        id: z.number().int().positive(),
        conversationId: z.number().int().positive(),
        senderId: z.number().int().positive(),
        sentAt: z.coerce.date().transform((date) => date.toISOString()),
        readAt: z.coerce
            .date()
            .nullable()
            .transform((date) => {
                if (date === null) return null;
                return date.toISOString();
            }),
        read: z.boolean().optional(),
    })
    .transform((message) => {
        let read = message.read;
        if (read === undefined) {
            read = message.readAt !== null;
        }
        return {
            ...message,
            read,
        };
    });
