-- SQLite doesn't directly support modifying constraints, so we need to recreate the table

-- 1. Create a new table with the updated constraint
CREATE TABLE orders_new (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER NOT NULL,
    table_number INTEGER NOT NULL,
    status TEXT CHECK(status IN ('PENDING', 'CONFIRMED', 'KITCHEN_CONFIRMED', 'PREPARING', 'READY', 'DELIVERED', 'DONE', 'CANCELLED')) DEFAULT 'PENDING',
    order_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    paid INTEGER DEFAULT 0 NOT NULL,
    FOREIGN KEY (customer_id) REFERENCES users(id)
);

-- 2. Copy data from the old table to the new one
INSERT INTO orders_new (id, customer_id, table_number, status, order_time, paid)
SELECT id, customer_id, table_number, status, order_time, 
       CASE WHEN paid IS NULL THEN 0 ELSE paid END 
FROM orders;

-- 3. Drop the old table
DROP TABLE orders;

-- 4. Rename the new table to the original name
ALTER TABLE orders_new RENAME TO orders; 