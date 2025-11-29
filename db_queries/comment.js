// db_queries/comment.js
const db = require('../db'); // Import the database connection


/**
 * Saves a new comment to the database.
 * @param {number} postId - The ID of the post the comment belongs to.
 * @param {number} authorId - The ID of the user who wrote the comment.
 * @param {string} content - The text content of the comment.
 * @returns {Promise<number>} The ID of the newly created comment.
 */
function createComment(postId, authorId, content) {
    return new Promise((resolve, reject) => {
        // SQL statement to insert the data into the comments table
        const sql = `INSERT INTO comments (post_id, author_id, content) VALUES (?, ?, ?)`;
        
        // db.run is used for INSERT, UPDATE, DELETE operations
        db.run(sql, [postId, authorId, content], function(err) {
            if (err) {
                return reject(err);
            }
            // 'this.lastID' returns the ID of the newly created row
            resolve(this.lastID); 
        });
    });
}

// 🔥 NEW: Function to retrieve all comments for a given post (READ) 🔥
/**
 * Retrieves comments for a specific post, joining with users to get the author's username.
 * @param {number} postId - The ID of the post to fetch comments for.
 * @returns {Promise<Array<Object>>} A list of comment objects.
 */
function getCommentsByPostId(postId) {
    return new Promise((resolve, reject) => {
        // JOIN comments (c) with users (u) to get the username
        const sql = `
            SELECT 
                c.id, 
                c.content, 
                c.created_at,
                c.author_id,    -- Needed for future Delete logic
                u.username AS author_username
            FROM comments c
            JOIN users u ON c.author_id = u.id
            WHERE c.post_id = ?
            ORDER BY c.created_at ASC
        `;
        // db.all is used to fetch multiple rows
        db.all(sql, [postId], (err, rows) => {
            if (err) {
                return reject(err);
            }
            resolve(rows); // Returns an array of comment objects
        });
    });
}


// Export both the creation and retrieval functions
module.exports = { createComment, getCommentsByPostId };