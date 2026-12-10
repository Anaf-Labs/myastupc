

CREATE TABLE app.events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device UUID NOT NULL REFERENCES app.devices(id) ON DELETE CASCADE,
    -- to be continue
);