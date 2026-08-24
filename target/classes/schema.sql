CREATE TABLE IF NOT EXISTS menu (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price REAL NOT NULL,
    description TEXT,
    is_available INTEGER NOT NULL,
    calories INTEGER,
    is_vegetarian BOOLEAN NOT NULL,
    is_gluten_free BOOLEAN NOT NULL,
    category TEXT CHECK(category IN ('starter', 'side', 'main', 'dessert', 'beverage')) NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    role VARCHAR(255) NOT NULL,
    dtype VARCHAR(255) NOT NULL
);
