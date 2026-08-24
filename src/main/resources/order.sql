CREATE TABLE orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER NOT NULL,
    table_number INTEGER NOT NULL,
    status TEXT CHECK(status IN ('PENDING', 'CONFIRMED', 'KITCHEN_CONFIRMED', 'PREPARING', 'READY', 'DELIVERED', 'DONE', 'CANCELLED')) DEFAULT 'PENDING',
    order_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    paid INTEGER DEFAULT 0 NOT NULL,
    FOREIGN KEY (customer_id) REFERENCES users(id)
);

-- Order items table (what was ordered)
CREATE TABLE order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    menu_item_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    total_price REAL NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (menu_item_id) REFERENCES menu(id)
);