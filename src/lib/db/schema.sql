-- Intended for a new, empty PostgreSQL database. Review before running.
BEGIN;

CREATE TABLE roles (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name text NOT NULL UNIQUE CHECK (name IN ('USER', 'ADMIN'))
);

INSERT INTO roles (name) VALUES ('USER'), ('ADMIN');

CREATE TABLE accounts (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email text NOT NULL UNIQUE CHECK (length(trim(email)) > 0),
    username text NOT NULL UNIQUE CHECK (username ~ '^[a-zA-Z0-9_]{3,30}$'),
    display_name text NOT NULL CHECK (length(trim(display_name)) > 0),
    preferred_city text,
    role_id integer NOT NULL DEFAULT 1 REFERENCES roles(id),
    password_hash text NOT NULL CHECK (length(password_hash) > 0),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE reports (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    author_id integer NOT NULL REFERENCES accounts(id),
    type text NOT NULL CHECK (type IN ('MISSING', 'SPOTTED', 'TEMPORARY_CARE')),
    case_status text NOT NULL DEFAULT 'ACTIVE' CHECK (case_status IN ('ACTIVE', 'RESOLVED')),
    species text NOT NULL CHECK (length(trim(species)) > 0),
    pet_name text CHECK (pet_name IS NULL OR length(trim(pet_name)) > 0),
    description text NOT NULL CHECK (length(trim(description)) > 0),
    identifying_characteristics text CHECK (identifying_characteristics IS NULL OR length(trim(identifying_characteristics)) > 0),
    occurred_at timestamptz NOT NULL,
    latitude double precision NOT NULL CHECK (latitude BETWEEN -90 AND 90),
    longitude double precision NOT NULL CHECK (longitude BETWEEN -180 AND 180),
    city text NOT NULL CHECK (length(trim(city)) > 0),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (id, author_id)
);

CREATE TABLE photos (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    report_id integer NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    storage_key text NOT NULL CHECK (length(trim(storage_key)) > 0),
    alt_text text NOT NULL CHECK (length(trim(alt_text)) > 0),
    sort_order integer NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE conversations (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    report_id integer NOT NULL,
    initiator_id integer NOT NULL REFERENCES accounts(id),
    author_id integer NOT NULL REFERENCES accounts(id),
    created_at timestamptz NOT NULL DEFAULT now(),
    FOREIGN KEY (report_id, author_id) REFERENCES reports(id, author_id) ON DELETE CASCADE,
    UNIQUE (report_id, initiator_id),
    CHECK (initiator_id <> author_id)
);

CREATE TABLE messages (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    conversation_id integer NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    sender_id integer NOT NULL REFERENCES accounts(id),
    body text NOT NULL CHECK (length(trim(body)) > 0),
    sent_at timestamptz NOT NULL DEFAULT now(),
    read_at timestamptz
);

CREATE FUNCTION check_message_sender() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM conversations
        WHERE id = NEW.conversation_id
          AND NEW.sender_id IN (initiator_id, author_id)
    ) THEN
        RAISE EXCEPTION 'Message sender must be a conversation participant' USING ERRCODE = '23514';
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER messages_sender_check BEFORE INSERT OR UPDATE OF conversation_id, sender_id
ON messages FOR EACH ROW EXECUTE FUNCTION check_message_sender();

CREATE FUNCTION prevent_conversation_participant_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NEW.report_id <> OLD.report_id OR NEW.initiator_id <> OLD.initiator_id OR NEW.author_id <> OLD.author_id THEN
        RAISE EXCEPTION 'Conversation participants and report cannot be changed' USING ERRCODE = '23514';
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER conversations_participants_check BEFORE UPDATE OF report_id, initiator_id, author_id
ON conversations FOR EACH ROW EXECUTE FUNCTION prevent_conversation_participant_change();

CREATE INDEX reports_occurred_at_idx ON reports (occurred_at DESC, id DESC);
CREATE INDEX reports_author_id_idx ON reports (author_id);
CREATE INDEX photos_report_id_idx ON photos (report_id, sort_order, id);
CREATE INDEX conversations_initiator_id_idx ON conversations (initiator_id);
CREATE INDEX conversations_author_id_idx ON conversations (author_id);
CREATE INDEX messages_conversation_id_idx ON messages (conversation_id, sent_at, id);

COMMIT;
