CREATE TABLE IF NOT EXISTS tasks (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'pending'
);

INSERT INTO tasks (title, description, status)
VALUES
('Buy groceries','Milk and eggs','pending');