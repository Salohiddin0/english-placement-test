INSERT INTO profiles (id, email, name, role, assigned_level_id)
VALUES (
    '1e0f802a-56ea-4dac-83d9-689c961dd7f3',
    'sulaymonovsaloxiddin092@gmail.com',
    'abdulhayevmuhsin@gmail.com',
    '786300f7-9355-43e3-a639-26d6b0073b9e',
    'Super Admin',
    'super_admin',
    NULL
)
ON CONFLICT (id) DO UPDATE SET
    role = 'super_admin',
    name = 'Super Admin';