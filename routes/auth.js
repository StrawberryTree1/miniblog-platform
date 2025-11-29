// Import required modules
const express = require('express');
const bcrypt = require('bcrypt');
const db = require('../db'); // Database connection file (Updated path to './db')
const router = express.Router(); // Create a router instance

// Set the number of salt rounds for password hashing (higher = more secure but slower)
const saltRounds = 10;

// ======================================================================
// GET /register - Display the registration form
// ======================================================================
router.get('/register', (req, res) => {
    // Renders the "register.ejs" view with no initial message
    res.render('register', { message: null });
});

// ======================================================================
// POST /register - Process registration form submission
// ======================================================================
router.post('/register', (req, res) => {
    // Destructure data from the form fields
    const { username, email, password } = req.body;

    // 1 Validate that all fields are filled
    if (!username || !email || !password) {
        // Rerender the page with an error message
        return res.render('register', { message: 'All fields are required.', error: true });
    }

    // 2️ Define the default role for new users
    const defaultRole = 'user'; // <-- NEW: Assign default role

    // 3️ Hash the password for security
    bcrypt.hash(password, saltRounds, (err, hash) => {
        if (err) {
            console.error('Hashing error:', err);
            // If hashing fails, return an error message to the user
            return res.render('register', { message: 'Error processing password.', error: true });
        }

        // 4️ Insert the new user into the database
        // Updated SQL query to include the 'role' column
        db.run(
            'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
            [username, email, hash, defaultRole], // <-- NEW: Pass defaultRole
            function (dbErr) {
                if (dbErr) {
                    // Check for duplicate usernames or emails
                    if (dbErr.message.includes('UNIQUE constraint failed')) {
                        return res.render('register', { message: 'Username or Email already exists.', error: true });
                    }

                    // Any other unexpected database error
                    console.error('Database error during registration:', dbErr.message);
                    return res.render('register', { message: 'An unexpected error occurred.', error: true });
                }

                // 5️ Registration successful!
                // Redirect user to login page with a success message
                res.render('login', { message: 'Registration successful! Please log in.', error: false });
            }
        );
    });
});

// ======================================================================
// EXPORT ROUTER
// This makes the routes accessible to server.js
// ======================================================================
module.exports = router;