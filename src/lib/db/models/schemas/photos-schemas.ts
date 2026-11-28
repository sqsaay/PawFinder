// This module defines Zod schemas for validating photo payloads and database rows.
import { z } from "zod";

// This schema validates photo payloads before they are stored in the database.
// Example use would be validating a photo payload before creating or updating a photo.
export const newPhotoSchema = z.strictObject({
    storageKey: z.string().trim().min(1),
    altText: z.string().trim().min(1),
    sortOrder: z.number().int().min(0).max(2147483647),
});

// This schema validates photo rows returned from the database.
// This schema is used to validate photo data retrieved from the database.
// Example use would be validating query results before returning them from a photo model.
export const existingPhotoSchema = newPhotoSchema.extend({
    id: z.number().int().positive(),
    reportId: z.number().int().positive(),
    createdAt: z.coerce.date().transform((date) => date.toISOString()),
});
