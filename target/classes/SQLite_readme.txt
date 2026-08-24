Everyone please install SQLite from here: https://www.sqlite.org/download.html

After extracting, run "sqlite3 --version" on command line to check its installed properly, you may have to add the path if it doesn't work.
Windows:

Go to "Environment Variables" settings.
Under "System Variables," find the Path variable and click "Edit."
Add the folder where sqlite3.exe is located (e.g., C:\sqlite).
Click "OK" and restart your terminal.


Mac/Linux:

Add the SQLite binary folder to your PATH:

export PATH=$PATH:/usr/local/bin
Add this line to your ~/.bashrc or ~/.zshrc file for persistence.


How to Run sql files

Open your SQLite database:

sqlite3 restaurant.db 
This creates the database file.

Execute the SQL file containing the INSERT statements:

.read schema.sql
.read create_menu.sql
Verify the data:

SELECT * FROM menu;


You can then use ".exit" to exit out of SQLite.



command on eclipse to test database connection:
"mvn compile exec:java -Dexec.mainClass="uk.ac.rhul.group26.restaurant_menu_management.DatabaseManager""


Maven and SQLite integration dependency:

<dependency>
    <groupId>org.xerial</groupId>
    <artifactId>sqlite-jdbc</artifactId>
    <version>3.48.0.0</version>
</dependency>