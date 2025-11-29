const sqlite3 = require('sqlite3').verbose();
const DB_PATH = './blog.db'; // The file path for the SQLite database

// Connect to the database. If the file doesn't exist, it will be created.
const db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
        console.error("Database connection error:", err.message);
    } else {
        console.log('Connected to the SQLite database.');
        // Run database initialization after successful connection
        initializeDatabase(db);
    }
});

// Function to create the tables if they don't exist.
function initializeDatabase(db) {
    // 1. Create the USERS table
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            role TEXT DEFAULT 'user'
        )
    `, (err) => {
        if (err) {
            console.error("Error creating users table:", err.message);
        } else {
            console.log('Users table checked/created successfully.');

            // 2. Create the POSTS table (Depends on users)
            db.run(`
                CREATE TABLE IF NOT EXISTS posts (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    owner_id INTEGER NOT NULL,
                    title TEXT NOT NULL,
                    content TEXT NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
                )
            `, (err) => {
                if (err) {
                    console.error("Error creating posts table:", err.message);
                } else {
                    console.log('Posts table checked/created successfully.');

                    // 🔥 NEW ADDITION: Create the COMMENTS table (Depends on users and posts) 🔥
                    db.run(`
                        CREATE TABLE IF NOT EXISTS comments (
                            id INTEGER PRIMARY KEY AUTOINCREMENT,
                            post_id INTEGER NOT NULL,
                            author_id INTEGER NOT NULL,
                            content TEXT NOT NULL,
                            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                            FOREIGN KEY(post_id) REFERENCES posts(id) ON DELETE CASCADE,
                            FOREIGN KEY(author_id) REFERENCES users(id) ON DELETE CASCADE
                        )
                    `, (err) => {
                        if (err) {
                            console.error("Error creating comments table:", err.message);
                        } else {
                            console.log('Comments table checked/created successfully. Comments feature is ready for implementation.');
                        }
                    });
                    // 🔥 END OF NEW ADDITION 🔥

                }
            });
        }
    });
}

// Export the database object so server.js can use it
module.exports = db;