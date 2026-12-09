// This module defines Zod schemas for validating report payloads and database rows.
import { z } from "zod";

// This schema validates report payloads, including required fields and date formats.
// This schema is used to validate incoming report data before it is stored in the database.
// Example use would be validating a report payload before creating or updating a report.
export const newReportSchema = z.strictObject({
    type: z.enum(["MISSING", "SPOTTED", "TEMPORARY_CARE"]),
    caseStatus: z.enum(["ACTIVE", "RESOLVED"]),
    originReportId: z
        .number()
        .int()
        .positive()
        .nullable()
        .optional()
        .default(null),
    species: z.string().trim().min(1),
    petName: z.string().trim().min(1).nullable(),
    description: z.string().trim().min(1),
    identifyingCharacteristics: z.string().trim().min(1).nullable(),
    occurredAt: z
        .string()
        .refine(
            (value) =>
                z.iso.date().safeParse(value).success ||
                z.iso.datetime({ offset: true }).safeParse(value).success,
            "Expected a valid date or ISO timestamp with timezone.",
        ),
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
    city: z.string().trim().min(1),
});

const dbCoordinate = (min: number, max: number) =>
    z.preprocess(
        (value) =>
            typeof value === "string" && value.trim() !== ""
                ? Number(value)
                : value,
        z.number().finite().min(min).max(max),
    );

// This schema validates report rows returned from the database.
// This schema is used to validate report data retrieved from the database.
// Example use would be validating query results before returning them from a report model.
export const existingReportSchema = newReportSchema.extend({
    id: z.number().int().positive(),
    authorId: z.number().int().positive(),
    latitude: dbCoordinate(-90, 90),
    longitude: dbCoordinate(-180, 180),
    occurredAt: z.coerce.date().transform((date) => date.toISOString()),
    createdAt: z.coerce.date().transform((date) => date.toISOString()),
    updatedAt: z.coerce.date().transform((date) => date.toISOString()),
});
