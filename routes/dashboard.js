const express = require('express');
const bcrypt = require('bcrypt');
const db = require('../db'); // Import the database connection
const router = express.Router(); // Create a router instance
// 🔥 NEW: Import the function to get a user's specific posts
const { getPostsByOwnerId } = require('../db_queries/post'); 

// --------------------------------------------------------------------------------
// LOGIN ROUTES
// --------------------------------------------------------------------------------

// GET: Display the login form
router.get('/login', (req, res) => {
    res.render('login', { message: null });
});

// POST: Process the login form submission
router.post('/login', (req, res) => {
    const { email, password } = req.body;

    // 1. Check if the user exists and SELECT the 'role' column
    db.get('SELECT id, username, password_hash, role FROM users WHERE email = ?', [email], (dbErr, user) => {
        if (dbErr) {
            console.error("Database error during login query:", dbErr.message);
            return res.render('login', { message: 'An internal error occurred.', error: true });
        }

        // 2. If no user found
        if (!user) {
            return res.render('login', { message: 'Invalid email or password.', error: true });
        }

        // 3. Compare password with the stored hash
        bcrypt.compare(password, user.password_hash, (hashErr, result) => {
            if (hashErr || !result) {
                return res.render('login', { message: 'Invalid email or password.', error: true });
            }

            // 4. Store user object (including role) in the session
            req.session.user = {
                id: user.id, // CRUCIAL for fetching user's posts
                username: user.username,
                role: user.role
            };

            // Redirect to dashboard
            res.redirect('/dashboard');
        });
    });
});

// --------------------------------------------------------------------------------
// LOGOUT ROUTE
// --------------------------------------------------------------------------------
router.get('/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) {
            console.error("Session destroy error:", err);
            return res.redirect('/');
        }
        res.redirect('/');
    });
});

// --------------------------------------------------------------------------------
// DASHBOARD ROUTE (Protected) - NOW ASYNC
// --------------------------------------------------------------------------------
router.get('/dashboard', async (req, res) => { // 🔥 Made ASYNC
    // Verify user is logged in
    if (!req.session.user) {
        return res.render('login', { message: 'You must be logged in to access the dashboard.', error: true });
    }

    const user = req.session.user;

    try {
        // 🔥 NEW: Fetch only the posts created by the logged-in user
        const userPosts = await getPostsByOwnerId(user.id);

        // Render dashboard with user data and the fetched posts
        res.render('dashboard', { 
            username: user.username, 
            role: user.role,
            message: `Welcome to the Dashboard, ${user.username}! Your current role is: ${user.role}.`,
            posts: userPosts // 🔥 Pass the user's posts array
        });
    } catch (err) {
        console.error("Error fetching user posts for dashboard:", err);
        // Render dashboard with an error message and no posts
        res.render('dashboard', {
            username: user.username, 
            role: user.role,
            message: 'Error loading your posts.',
            posts: [] // Pass empty array on error
        });
    }
});

module.exports = router;