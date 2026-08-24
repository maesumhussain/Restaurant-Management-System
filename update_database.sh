#!/bin/bash

# Path to your SQLite database file
DB_FILE="restaurant.db"

# Check if the database file exists
if [ ! -f "$DB_FILE" ]; then
    echo "Database file not found: $DB_FILE"
    exit 1
fi

# Run the SQL scripts to update the database
echo "Updating database schema..."

# Execute SQL scripts
sqlite3 $DB_FILE < src/main/resources/update_orders_status.sql

echo "Database schema updated successfully." 