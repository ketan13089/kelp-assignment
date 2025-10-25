CREATE TABLE IF NOT EXISTS public.users(
    id SERIAL PRIMARY KEY,
    name VARCHAR NOT NULL,
    age INT NOT NULL,
    address JSONB NULL,
    additional_info JSONB NULL
);

--index
CREATE INDEX IF NOT EXISTS idx_users_age on public.users(age);