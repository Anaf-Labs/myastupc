

CREATE TABLE app.event_type (
    key TEXT PRIMARY KEY,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ
);

CREATE TABLE app.events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_ UUID NOT NULL REFERENCES app.devices(id) ON DELETE CASCADE,
    event TEXT NOT NULL REFERENCES app.event_type(key) ON DELETE RESTRICT,
    created_by_ UUID REFERENCES app.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);