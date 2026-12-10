-- CREATE TYPE app.devices_model AS ENUM ('DELL', 'HP', 'LENOVO', 'ASUS', 'ACER', 'MSI', 'SAMSUNG', 'LG', 'HUAWEI', 'SONY');


CREATE TABLE app.devices_models (
    key TEXT PRIMARY KEY,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ
);

CREATE TABLE app.devices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_ UUID NOT NULL REFERENCES app.users(id) ON DELETE CASCADE,
    model TEXT NOT NULL REFERENCES app.devices_models(key) ON DELETE RESTRICT,
    name TEXT,
    serial_number TEXT NOT NULL,
    img_1 TEXT,
    img_2 TEXT,
    img_3 TEXT,
    lost BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ,
    deleted_at TIMESTAMPTZ
);

CREATE UNIQUE INDEX IF NOT EXISTS unique_serial_number_per_not_deleted_devices
ON app.devices (serial_number)
WHERE deleted_at IS NULL;