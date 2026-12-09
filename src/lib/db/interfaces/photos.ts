// This interface defines photo metadata submitted with a report photo.
// It contains storage, alternate text, and display order fields.
// It differs from ExistingPhoto because it omits database identity and timestamps.
// Example use is when creating or updating a report from form values.
export interface NewPhoto {
    storageKey: string;
    altText: string;
    sortOrder: number;
}

// This interface defines a persisted photo record returned from the database.
// It includes photo identity, report ownership, and creation data.
// It differs from NewPhoto because it represents an existing database record.
// Example use is when listing photos attached to a report.
export interface ExistingPhoto extends NewPhoto {
    id: number;
    reportId: number;
    createdAt: string;
}
