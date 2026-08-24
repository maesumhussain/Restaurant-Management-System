-- Add paid column to orders table
ALTER TABLE orders ADD COLUMN paid INTEGER DEFAULT 0 NOT NULL; 