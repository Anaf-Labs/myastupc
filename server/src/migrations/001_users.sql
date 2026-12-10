CREATE SCHEMA IF NOT EXISTS app;

CREATE TYPE app.gender_type AS ENUM ('MALE', 'FEMALE');
-- CREATE TYPE app.department_type AS ENUM ('PRE-ENGINNERING');
-- CREATE TYPE app.role_type AS ENUM ('STUDENT', 'ADMIN', 'GURD');

CREATE TABLE app.roles (
    key TEXT PRIMARY KEY,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ
);

CREATE TABLE app.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    clerk_id TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL REFERENCES app.roles(key) ON DELETE RESTRICT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    gender app.gender_type NOT NULL,
    phone TEXT NOT NULL,
    img TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ,
    deleted_at TIMESTAMPTZ
);

CREATE UNIQUE INDEX IF NOT EXISTS unique_email_per_active_user
ON app.users (email)
WHERE deleted_at IS NULL;

CREATE TABLE app.permissions (
    key TEXT PRIMARY KEY,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE app.role_permission (
    role TEXT NOT NULL REFERENCES app.roles(key) ON DELETE RESTRICT,
    permission TEXT NOT NULL REFERENCES app.permissions(key) ON DELETE RESTRICT,
    PRIMARY KEY (role, permission)
);

CREATE TABLE app.departments (
    key TEXT PRIMARY KEY,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ
);

CREATE TABLE app.student_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_ UUID NOT NULL REFERENCES app.users(id) ON DELETE CASCADE,
    student_id TEXT NOT NULL,
    student_code TEXT,
    section TEXT NOT NULL,
    department TEXT NOT NULL REFERENCES app.departments(key) ON DELETE RESTRICT,
    created_by UUID REFERENCES app.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ,
    deleted_at TIMESTAMPTZ
);

CREATE UNIQUE INDEX IF NOT EXISTS unique_student_id_code_per_active_student
ON app.student_profiles (student_id, student_code)
WHERE deleted_at IS NULL;