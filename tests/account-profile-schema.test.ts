import { describe, expect, it } from "vitest";
import { profileUpdateSchema } from "../src/lib/db/models/schemas/accounts-schemas";

describe("Profile update schema", () => {
    it("trims and validates partial profile updates", () => {
        expect(
            profileUpdateSchema.parse({ preferredCity: "  Provo " }),
        ).toEqual({ preferredCity: "Provo" });
        expect(
            profileUpdateSchema.parse({ preferredCity: null }),
        ).toEqual({ preferredCity: null });
        expect(
            profileUpdateSchema.parse({ displayName: "  Sam  " }),
        ).toEqual({ displayName: "Sam" });
    });

    it("rejects empty updates and fields outside the profile", () => {
        expect(profileUpdateSchema.safeParse({}).success).toBe(false);
        expect(
            profileUpdateSchema.safeParse({
                preferredCity: "Provo",
                role: "ADMIN",
            }).success,
        ).toBe(false);
        expect(
            profileUpdateSchema.safeParse({
                preferredCity: " ".repeat(1),
            }).success,
        ).toBe(false);
        expect(
            profileUpdateSchema.safeParse({
                preferredCity: "a".repeat(256),
            }).success,
        ).toBe(false);
    });
});
