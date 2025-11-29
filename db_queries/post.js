// db_queries/post.js
const db = require('../db'); // Import the database connection

// Function to create a new post
function createPost(authorId, title, content) {
    return new Promise((resolve, reject) => {
        const sql = `INSERT INTO posts (owner_id, title, content) VALUES (?, ?, ?)`;
        db.run(sql, [authorId, title, content], function(err) {
            if (err) {
                return reject(err);
            }
            // 'this.lastID' returns the ID of the newly created post
            resolve(this.lastID);
        });
    });
}

// Function to fetch posts for a specific user (for the Dashboard)
function getPostsByOwnerId(ownerId) {
    return new Promise((resolve, reject) => {
        const sql = `
            SELECT 
                id, title, created_at
            FROM posts
            WHERE owner_id = ?
            ORDER BY created_at DESC
        `;
        // db.all is used because we expect multiple rows (posts)
        db.all(sql, [ownerId], (err, rows) => {
            if (err) {
                return reject(err);
            }
            resolve(rows);
        });
    });
}

// Function to fetch all posts with Author Display (for the Home Page)
function getAllPosts() {
    return new Promise((resolve, reject) => {
        // JOIN posts with users to get the username
        const sql = `
            SELECT 
                p.id, 
                p.title, 
                SUBSTR(p.content, 1, 200) AS snippet, 
                p.created_at, 
                u.username AS author_username
            FROM posts p
            JOIN users u ON p.owner_id = u.id
            ORDER BY p.created_at DESC
        `;
        db.all(sql, [], (err, rows) => {
            if (err) {
                return reject(err);
            }
            resolve(rows);
        });
    });
}

// Function to fetch a single post by ID with Author Display
function getPostById(postId) {
    return new Promise((resolve, reject) => {
        const sql = `
            SELECT 
                p.id, 
                p.title, 
                p.content, 
                p.created_at, 
                p.owner_id,
                u.username AS author
            FROM posts p
            JOIN users u ON p.owner_id = u.id
            WHERE p.id = ?
        `;
        // db.get is used because we expect only one row (single post)
        db.get(sql, [postId], (err, row) => {
            if (err) {
                return reject(err);
            }
            resolve(row);
        });
    });
}

// Function to edit a post (Update)
function updatePost(postId, title, content) {
    return new Promise((resolve, reject) => {
        const sql = `UPDATE posts SET title = ?, content = ? WHERE id = ?`;
        db.run(sql, [title, content, postId], function(err) {
            if (err) {
                return reject(err);
            }
            
            if (this.changes === 0) {
                return reject(new Error('Post not found or no changes made.'));
            }
            resolve(this.changes);
        });
    });
}

// Function to delete a post (Delete)
function deletePost(postId) {
    return new Promise((resolve, reject) => {
        const sql = `DELETE FROM posts WHERE id = ?`;
        db.run(sql, [postId], function(err) {
            if (err) {
                return reject(err);
            }
            // Check if any rows were affected
            if (this.changes === 0) {
                return reject(new Error('Post not found.'));
            }
            resolve(this.changes);
        });
    });
}

// 🔥 NEW: Function to search posts by keyword in title or content
function searchPosts(keyword) {
    return new Promise((resolve, reject) => {
        // The '%' symbols enable a partial match search (e.g., 'tech' finds 'technology')
        const searchTerm = '%' + keyword + '%';
        const sql = `
            SELECT 
                p.id, 
                p.title, 
                SUBSTR(p.content, 1, 200) AS snippet, 
                p.created_at, 
                u.username AS author_username
            FROM posts p
            JOIN users u ON p.owner_id = u.id
            WHERE p.title LIKE ? OR p.content LIKE ?
            ORDER BY p.created_at DESC
        `;
        db.all(sql, [searchTerm, searchTerm], (err, rows) => {
            if (err) {
                return reject(err);
            }
            resolve(rows);
        });
    });
}

// Export all post functions for use in routes
module.exports = { 
    createPost, 
    getAllPosts, 
    getPostsByOwnerId, 
    getPostById, 
    updatePost,
    searchPosts,
    deletePost 
    
};