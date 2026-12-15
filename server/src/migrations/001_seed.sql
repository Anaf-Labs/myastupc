INSERT INTO app.departments (key)
VALUES 
    ('PRE-ENGINEERING'),
    ('PRE-SCIENCE');

INSERT INTO app.roles (key)
VALUES
    ('ADMIN'),
    ('STUDENT'),
    ('GUARD');

INSERT INTO app.permissions (key, description)
VALUES
    ('VIEW_STUDENT', 'VIEW STUDENTS ON THE SYSTEM.'),
    ('REGISTER_STUDENT', 'REGISTER STUDENTS TO THE SYSTEM.'),
    ('VIEW_DEVICE', 'VIEW STUDENTS DEVICE ON THE SYSTEM'),
    ('REGISTER_DEVICE', 'REGISTER STUDENTS DEVICE TO THE SYSTEM.');

INSERT INTO app.role_permission (role, permission)
VALUES
    ('ADMIN', 'VIEW_STUDENT'),
    ('ADMIN', 'REGISTER_STUDENT'),
    ('ADMIN', 'VIEW_DEVICE'),
    ('ADMIN', 'REGISTER_DEVICE'),
    ('GUARD', 'VIEW_DEVICE');

INSERT INTO app.devices_models (key)
VALUES
    ('HP'),
    ('DELL'),
    ('ACER'),
    ('ASUS'),
    ('LENOVO'),
    ('SAMSUNG'),
    ('OTHER');