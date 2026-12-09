# PawFinder Data Model

This is a proposed MVP model based on the [PawFinder specification](./pawfinder-spec.md). It uses five core entities and intentionally keeps public report information separate from private messages.

## Database choice

The initial schema targets PostgreSQL/Neon. Run [schema.sql](../src/lib/db/schema.sql) only on a new, empty database after reviewing it. It uses integer identity keys and separate latitude/longitude columns for the public map point; spatial queries may require PostGIS later. It does not configure authentication or photo storage.

Database tables use the exact quoted names `Account`, `Report`, `Photo`, `Conversation`, and `Message`. Database columns are lowercase identifiers without underscores (for example, `displayname`, `authorid`, and `readat`). API payloads continue to use camelCase names.

## Core entities

### Account

| Field           | Type / notes                                       |
| --------------- | -------------------------------------------------- |
| `id`            | Primary key                                        |
| `email`         | Required, unique                                   |
| `displayname`   | Required                                           |
| `preferredcity` | Optional city label used to initialize searches    |
| `username`      | Required, unique, 3-30 letters/numbers/underscores |
| `passwordhash`  | bcrypt hash; never expose or store plaintext       |
| `createdat`     | Account creation timestamp                         |
| `role`          | `USER` or `ADMIN`; defaults to `USER`              |

The role is stored directly on the account and constrained by the database. A role is not authentication; credentials and sessions remain with the later authentication provider.

Authentication credentials/session data are managed by the selected authentication approach; they are not exposed through public account data.

### Report

| Field                        | Type / notes                                                      |
| ---------------------------- | ----------------------------------------------------------------- |
| `id`                         | Primary key                                                       |
| `authorid`                   | Foreign key to `Account.id`                                       |
| `type`                       | `MISSING`, `SPOTTED`, or `TEMPORARY_CARE`                         |
| `casestatus`                 | `ACTIVE` or `RESOLVED`; distinct from `type`                      |
| `species`                    | Required, filterable animal species                               |
| `petname`                    | Optional; primarily applicable to Missing reports                 |
| `description`                | Required report description                                       |
| `identifyingcharacteristics` | Optional details, such as color or markings                       |
| `occurredat`                 | Last-seen date for Missing; observation date/time for other types |
| `latitude`, `longitude`      | Required coordinates of the author-selected public map point      |
| `city`                       | City label associated with the public point, used for city search |
| `createdat`, `updatedat`     | Record timestamps                                                 |

The report type determines which report fields are applicable. Spotted and Temporary Care reports do not require a linked Missing report. A report's public point must never be replaced with a privately shared pickup/care address.

### Photo

| Field        | Type / notes                                                         |
| ------------ | -------------------------------------------------------------------- |
| `id`         | Primary key                                                          |
| `reportid`   | Foreign key to `Report.id`                                           |
| `storagekey` | Reference to the uploaded image in the selected file-storage service |
| `alttext`    | Accessible description                                               |
| `sortorder`  | Display order within the report                                      |
| `createdat`  | Upload timestamp                                                     |

### Conversation

| Field         | Type / notes                                            |
| ------------- | ------------------------------------------------------- |
| `id`          | Primary key                                             |
| `reportid`    | Foreign key to the report being discussed               |
| `initiatorid` | Foreign key to the account that starts the conversation |
| `authorid`    | Foreign key to the report's author                      |
| `createdat`   | Conversation creation timestamp                         |

For the MVP, allow at most one conversation per `(reportid, initiatorid)`. `authorid` must match the linked report's `authorid`; the initiator cannot be the report author.

### Message

| Field            | Type / notes                                                    |
| ---------------- | --------------------------------------------------------------- |
| `id`             | Primary key                                                     |
| `conversationid` | Foreign key to `Conversation.id`                                |
| `senderid`       | Foreign key to `Account.id`; must be a conversation participant |
| `body`           | Required private message text                                   |
| `sentat`         | Message timestamp                                               |
| `readat`         | Optional timestamp for inbox read state                         |
| `read`           | Required boolean indicating whether the recipient has read it  |

Phone numbers and pickup/care addresses may be shared in message text, so messages must remain private to the conversation participants and must never be included in public report or map responses.

The database stores both `read` and `readat`; creating a message sets `read` to `false`, and marking it read sets the boolean and timestamp. Fetching messages does not mark them read.

## Entity relationships

```mermaid
erDiagram
    Account ||--o{ Report : authors
    Report ||--o{ Photo : includes
    Report ||--o{ Conversation : discusses
    Account ||--o{ Conversation : initiates
    Account ||--o{ Conversation : receives_as_author
    Conversation ||--o{ Message : contains
    Account ||--o{ Message : sends

    Account {
        integer id PK
        string email UK
        string username UK
        string displayname
        string preferredcity
        string role
        datetime createdat
        string passwordhash
    }
    Report {
        integer id PK
        integer authorid FK
        report_type type
        string casestatus
        string species
        string petname
        string description
        string identifyingcharacteristics
        datetime occurredat
        float latitude
        float longitude
        string city
        datetime createdat
        datetime updatedat
    }
    Photo {
        integer id PK
        integer reportid FK
        string storagekey
        string alttext
        int sortorder
        datetime createdat
    }
    Conversation {
        integer id PK
        integer reportid FK
        integer initiatorid FK
        integer authorid FK
        datetime createdat
    }
    Message {
        integer id PK
        integer conversationid FK
        integer senderid FK
        string body
        datetime sentat
        datetime readat
        boolean read
    }
```

## Relationship and access rules

- One account can author many reports; each report has exactly one author.
- One report can have many photos and many conversations. Each conversation is tied to one report and its author.
- One conversation has many messages. Each message has one sender, who must be one of that conversation's two participants.
- A conversation can be opened by a signed-in user contacting the report author; a user cannot start a conversation with themself.
- Only the report author can edit, delete, or resolve their report. Only conversation participants can read or send messages in that conversation.
- Public report/map queries return report details, photos, and the public point only; they do not return messages or private contact/care information.
- `type` (`MISSING`, `SPOTTED`, `TEMPORARY_CARE`) and `casestatus` (`ACTIVE`, `RESOLVED`) are independent fields. Resolving a case must not change its report type.
- Deleting a report cascades to its photo metadata, conversations, and messages. Deleting photo metadata does not remove a stored file; file-storage integration is not implemented.

## API implementation status

The public report list, report detail, and report photo-metadata endpoints query the database. Protected endpoints return `503 AUTHENTICATION_UNAVAILABLE` until a trusted authentication layer is connected; they do not accept a client-supplied account ID. The account-scoped controller functions and queries are intended to be called only after that layer has established the account identity. They must not be exposed directly as route handlers.

Photo responses expose `storageKey` as public metadata. Store only non-secret object identifiers there, never credentials or private signed URLs. Image upload, serving, and storage cleanup are not implemented.

The OpenAPI source is the `@openapi` comments in the API route files; run `npm run swagger` after editing them to regenerate the specification used by `/api-doc`.
