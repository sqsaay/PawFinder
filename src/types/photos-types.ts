// This interface defines the input required to create a photo.
// This interface is to be used for representing the input data needed to create a photo.
// Example use would be in a function that creates a photo record from user-provided data.
export interface NewPhotoInput {
    storageKey: string;
    altText: string;
    sortOrder: number;
}

// this interface defines a photo with its ID, report ID, and creation timestamp. the extends means Photo includes all the properties from PhotoInput, plus the additional properties defined below.
// This interface is to be used for representing a complete photo record, including its ID, report ID, and creation timestamp.
// Example use would be in a function that retrieves a complete photo record from the database.
export interface ExistingPhoto extends NewPhotoInput {
    id: number;
    reportId: number;
    createdAt: string;
}
