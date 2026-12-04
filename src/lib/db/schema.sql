-- Intended for a new, empty PostgreSQL database. Review before running.
BEGIN;

CREATE TABLE "Account" (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email text NOT NULL UNIQUE CHECK (length(trim(email)) > 0),
    displayname text NOT NULL CHECK (length(trim(displayname)) > 0),
    preferredcity text,
    createdat timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE "Report" (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    authorid integer NOT NULL REFERENCES accounts(id),
    type text NOT NULL CHECK (type IN ('MISSING', 'SPOTTED', 'TEMPORARY_CARE')),
    casestatus text NOT NULL DEFAULT 'ACTIVE' CHECK (casestatus IN ('ACTIVE', 'RESOLVED')),
    species text NOT NULL CHECK (length(trim(species)) > 0),
    petname text CHECK (pet_name IS NULL OR length(trim(petname)) > 0),
    description text NOT NULL CHECK (length(trim(description)) > 0),
    identifyingcharacteristics text CHECK (identifyingcharacteristics IS NULL OR length(trim(identifyingcharacteristics)) > 0),
    occurredat timestamptz NOT NULL,
    latitude double precision NOT NULL CHECK (latitude BETWEEN -90 AND 90),
    longitude double precision NOT NULL CHECK (longitude BETWEEN -180 AND 180),
    city text NOT NULL CHECK (length(trim(city)) > 0),
    createdat timestamptz NOT NULL DEFAULT now(),
    updatedat timestamptz NOT NULL DEFAULT now(),
    UNIQUE (id, author_id)
);

CREATE TABLE "Photo" (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    reportid integer NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    storagekey text NOT NULL CHECK (length(trim(storagekey)) > 0),
    alttext text NOT NULL CHECK (length(trim(alttext)) > 0),
    sortorder integer NOT NULL DEFAULT 0 CHECK (sortorder >= 0),
    createdat timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE "Conversation" (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    reportid integer NOT NULL,
    initiatorid integer NOT NULL REFERENCES accounts(id),
    authorid integer NOT NULL REFERENCES accounts(id),
    createdat timestamptz NOT NULL DEFAULT now(),
    FOREIGN KEY (reportid, authorid) REFERENCES reports(id, authorid) ON DELETE CASCADE,
    UNIQUE (reportid, initiatorid),
    CHECK (initiatorid <> authorid)
);

CREATE TABLE "Message" (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    conversationid integer NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    senderid integer NOT NULL REFERENCES accounts(id),
    body text NOT NULL CHECK (length(trim(body)) > 0),
    sentat timestamptz NOT NULL DEFAULT now(),
    readat timestamptz
);

CREATE FUNCTION check_message_sender() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM "Conversation"
        WHERE id = NEW.conversationid
          AND NEW.senderid IN (initiatorid, authorid)
    ) THEN
        RAISE EXCEPTION 'Message sender must be a conversation participant' USING ERRCODE = '23514';
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER messages_sender_check BEFORE INSERT OR UPDATE OF conversationid, senderid
ON "Message" FOR EACH ROW EXECUTE FUNCTION check_message_sender();

CREATE FUNCTION prevent_conversation_participant_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NEW.report_id <> OLD.report_id OR NEW.initiator_id <> OLD.initiator_id OR NEW.author_id <> OLD.author_id THEN
        RAISE EXCEPTION 'Conversation participants and report cannot be changed' USING ERRCODE = '23514';
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER conversations_participants_check BEFORE UPDATE OF reportid, initiatorid, authorid
ON conversation FOR EACH ROW EXECUTE FUNCTION prevent_conversation_participant_change();

CREATE INDEX reports_occurred_at_idx ON "Report" (occurredat DESC, id DESC);
CREATE INDEX reports_author_id_idx ON "Report" (authorid);
CREATE INDEX photos_report_id_idx ON "Photo" (reportid, sortorder, id);
CREATE INDEX conversations_initiator_id_idx ON "Conversation" (initiatorid);
CREATE INDEX conversations_author_id_idx ON "Conversation" (authorId);
CREATE INDEX messages_conversation_id_idx ON "Message" (conversationid, sentat, id);

COMMIT;
