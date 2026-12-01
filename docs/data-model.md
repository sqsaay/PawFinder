# PawFinder Data Model

This is a proposed MVP model based on the [PawFinder specification](./pawfinder-spec.md). It uses five core entities and intentionally keeps public report information separate from private messages.

## Database choice

The initial schema targets PostgreSQL/Neon. Run [schema.sql](../src/lib/db/schema.sql) only on a new, empty database after reviewing it. It uses integer identity keys and separate latitude/longitude columns for the public map point; spatial queries may require PostGIS later. It does not configure authentication or photo storage.

## Core entities

### Account

| Field           | Type / notes                                       |
| --------------- | -------------------------------------------------- |
| `id`            | Primary key                                        |
| `email`         | Required, unique                                   |
| `displayName`   | Required                                           |
| `preferredCity` | Optional city label used to initialize searches    |
| `username`      | Required, unique, 3-30 letters/numbers/underscores |
| `passwordHash`  | bcrypt hash; never expose or store plaintext       |
| `createdAt`     | Account creation timestamp                         |
| `roleId`        | Foreign key to `Role.id`; defaults to User         |

### Role

| Field  | Type / notes      |
| ------ | ----------------- |
| `id`   | Primary key       |
| `name` | `USER` or `ADMIN` |

The role table keeps authorization values centralized. A role is not authentication; credentials and sessions remain with the later authentication provider.

Authentication credentials/session data are managed by the selected authentication approach; they are not exposed through public account data.

### Report

| Field                        | Type / notes                                                      |
| ---------------------------- | ----------------------------------------------------------------- |
| `id`                         | Primary key                                                       |
| `authorId`                   | Foreign key to `Account.id`                                       |
| `type`                       | `MISSING`, `SPOTTED`, or `TEMPORARY_CARE`                         |
| `caseStatus`                 | `ACTIVE` or `RESOLVED`; distinct from `type`                      |
| `species`                    | Required, filterable animal species                               |
| `petName`                    | Optional; primarily applicable to Missing reports                 |
| `description`                | Required report description                                       |
| `identifyingCharacteristics` | Optional details, such as color or markings                       |
| `occurredAt`                 | Last-seen date for Missing; observation date/time for other types |
| `latitude`, `longitude`      | Required coordinates of the author-selected public map point      |
| `city`                       | City label associated with the public point, used for city search |
| `createdAt`, `updatedAt`     | Record timestamps                                                 |

The report type determines which report fields are applicable. Spotted and Temporary Care reports do not require a linked Missing report. A report's public point must never be replaced with a privately shared pickup/care address.

### Photo

| Field        | Type / notes                                                         |
| ------------ | -------------------------------------------------------------------- |
| `id`         | Primary key                                                          |
| `reportId`   | Foreign key to `Report.id`                                           |
| `storageKey` | Reference to the uploaded image in the selected file-storage service |
| `altText`    | Accessible description                                               |
| `sortOrder`  | Display order within the report                                      |
| `createdAt`  | Upload timestamp                                                     |

### Conversation

| Field         | Type / notes                                            |
| ------------- | ------------------------------------------------------- |
| `id`          | Primary key                                             |
| `reportId`    | Foreign key to the report being discussed               |
| `initiatorId` | Foreign key to the account that starts the conversation |
| `authorId`    | Foreign key to the report's author                      |
| `createdAt`   | Conversation creation timestamp                         |

For the MVP, allow at most one conversation per `(reportId, initiatorId)`. `authorId` must match the linked report's `authorId`; the initiator cannot be the report author.

### Message

| Field            | Type / notes                                                    |
| ---------------- | --------------------------------------------------------------- |
| `id`             | Primary key                                                     |
| `conversationId` | Foreign key to `Conversation.id`                                |
| `senderId`       | Foreign key to `Account.id`; must be a conversation participant |
| `body`           | Required private message text                                   |
| `sentAt`         | Message timestamp                                               |
| `readAt`         | Optional timestamp for inbox read state                         |

Phone numbers and pickup/care addresses may be shared in message text, so messages must remain private to the conversation participants and must never be included in public report or map responses.

Message responses also include a `read` boolean derived from `readAt`; it is not a separate database column. A future client-triggered action should mark a message read when its recipient first sees it, after verifying the recipient's identity. Fetching messages does not mark them read.

## Entity relationships

```mermaid
erDiagram
    ROLE ||--o{ ACCOUNT : assigns
    ACCOUNT ||--o{ REPORT : authors
    REPORT ||--o{ PHOTO : includes
    REPORT ||--o{ CONVERSATION : discusses
    ACCOUNT ||--o{ CONVERSATION : initiates
    ACCOUNT ||--o{ CONVERSATION : receives_as_author
    CONVERSATION ||--o{ MESSAGE : contains
    ACCOUNT ||--o{ MESSAGE : sends

    ACCOUNT {
        integer id PK
        string email UK
        string displayName
        string preferredCity
        integer roleId FK
        string username UK
        string passwordHash
    }
    ROLE {
        integer id PK
        enum name
    }
    REPORT {
        integer id PK
        integer authorId FK
        enum type
        enum caseStatus
        string species
        string petName
        string description
        datetime occurredAt
        float latitude
        float longitude
        string city
    }
    PHOTO {
        integer id PK
        integer reportId FK
        string storageKey
        string altText
        int sortOrder
    }
    CONVERSATION {
        integer id PK
        integer reportId FK
        integer initiatorId FK
        integer authorId FK
        datetime createdAt
    }
    MESSAGE {
        integer id PK
        integer conversationId FK
        integer senderId FK
        string body
        datetime sentAt
        datetime readAt
    }
```

## Relationship and access rules

- One account can author many reports; each report has exactly one author.
- One report can have many photos and many conversations. Each conversation is tied to one report and its author.
- One conversation has many messages. Each message has one sender, who must be one of that conversation's two participants.
- A conversation can be opened by a signed-in user contacting the report author; a user cannot start a conversation with themself.
- Only the report author can edit, delete, or resolve their report. Only conversation participants can read or send messages in that conversation.
- Public report/map queries return report details, photos, and the public point only; they do not return messages or private contact/care information.
- `type` (`MISSING`, `SPOTTED`, `TEMPORARY_CARE`) and `caseStatus` (`ACTIVE`, `RESOLVED`) are independent fields. Resolving a case must not change its report type.
- Deleting a report cascades to its photo metadata, conversations, and messages. Deleting photo metadata does not remove a stored file; file-storage integration is not implemented.

## API implementation status

The public report list, report detail, and report photo-metadata endpoints query the database. Protected endpoints return `503 AUTHENTICATION_UNAVAILABLE` until a trusted authentication layer is connected; they do not accept a client-supplied account ID. The account-scoped controller functions and queries are intended to be called only after that layer has established the account identity. They must not be exposed directly as route handlers.

Photo responses expose `storageKey` as public metadata. Store only non-secret object identifiers there, never credentials or private signed URLs. Image upload, serving, and storage cleanup are not implemented.

The OpenAPI source is the `@openapi` comments in the API route files; run `npm run swagger` after editing them to regenerate the specification used by `/api-doc`.
