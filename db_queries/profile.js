// db_queries/profile.js

// Imports database connection from db.js
const db = require('../db'); 

// Helper function 
function runQuery(sql, params = []) {
    return new Promise((resolve, reject) => {
         // Determines correct SQLite method (get for SELECT or run for others)
        const method = sql.trim().toUpperCase().startsWith('SELECT') ? 'get' : 'run';
        
        db[method](sql, params, function(err, row) {
            if (err) {
                // error scenario: 
                return reject(err);
            }
            
            if (method === 'get') {
                // SELECT --> resolve with the row data
                resolve(row);
            } else { 
                // UPDATE/DELETE --> resolve with the number of rows affected
                resolve(this.changes);
            }
        });
    });
}

// --- PROFILE CRUD FUNCTIONS ---

// 1. View Profile (READ): Retrieves user's profile data
async function getProfileById(id) {
    // Non-sensitive public profile data (excluding password_hash)
    const sql = 'SELECT id, username, email, role FROM users WHERE id = ?';
    return runQuery(sql, [id]); 
}

// 2. Edit Profile (UPDATE): Modifies the user's profile data
async function updateProfile(id, newUsername, newEmail) {
    //SQL command updates the username and email where the ID matches the logged-in user.
    const sql = 'UPDATE users SET username = ?, email = ? WHERE id = ?';
    return runQuery(sql, [newUsername, newEmail, id]); 
}

// 3. Delete Account (DELETE): Removes the user from the database
async function deleteUser(id) {
    // IMPORTANT NOTE: For a real app, you must first delete related data (posts, comments)
    // For this project, we'll focus only on deleting the user row itself for simplicity.
    const sql = 'DELETE FROM users WHERE id = ?';
    return runQuery(sql, [id]);
}

// Export functions so routes file can use them
module.exports = {
    getProfileById,
    updateProfile,
    deleteUser
};