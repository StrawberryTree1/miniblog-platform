// routes/profile.js

const express = require('express');
const router = express.Router();

// Import profile functions 
const profileDB = require('../db_queries/profile'); 

//HELPER MIDDLEWARE: Ensures the user is logged in

// Profile pages  accessible to authenticated users
function requireLogin(req, res, next) {
    // The previous Authentication code stores user info in req.session.user
    if (req.session.user) {
        next(); // User is logged in --> next function/route handler
    } else {
        // User is not logged in --> redirect them to the login page
        res.redirect('/login'); 
    }
}

// --- ROUTE DEFINITIONS ---

// 1. GET /profile: Shows the user their profile details (READ operation)
router.get('/', requireLogin, async (req, res) => {
    try {
        // Retrieves unique ID of the logged-in user from the session
        const userId = req.session.user.id; 
        
        // Calls database function to fetch the profile data
        const profile = await profileDB.getProfileById(userId);
        
        // Renders the profile template --> views/profile.ejs
        res.render('profile', { 
            profile: profile,
            // Passes the required session data to the view for navigation/display
            loggedIn: true,
            role: req.session.user.role,
            // Checks query string for success or error messages from a POST redirect
            message: req.query.message 
        });
    } catch (error) {
        console.error("Error fetching profile:", error);
        res.status(500).render('error', { message: 'Failed to load profile due to a server error.' });
    }
});

// 2. POST /profile: Handles the form submission for updates (UPDATE operation)
router.post('/', requireLogin, async (req, res) => {
    // req.body contains the form data (username, email) thanks to the bodyParser middleware in server.js
    const { username, email } = req.body; 
    const userId = req.session.user.id;
    
    try {
        // Calls database function to update the user record
        const changes = await profileDB.updateProfile(userId, username, email);
        
        if (changes > 0) {
            req.session.user.username = username; 
            
            // Redirects with a success message
            res.redirect('/profile?message=Profile+updated+successfully!');
        } else {
            res.redirect('/profile?message=No+changes+were+made.');
        }
    } catch (error) {
        // Handle errors --> user tries to submit an in-use username/email
        let message = 'Failed to update profile due to an unknown server error.';
        if (error.message && error.message.includes('SQLITE_CONSTRAINT')) {
            message = 'Error: That username or email is already in use.';
        }
        // Redirects with the error message
        res.redirect(`/profile?message=${encodeURIComponent(message)}&error=true`);
    }
});

module.exports = router;