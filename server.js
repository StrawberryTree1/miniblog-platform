// server.js
const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt');
const db = require('./db'); // Import our database connection file
// 🔥 CORRECT IMPORT: Only this line is needed, importing both functions
const { getAllPosts, searchPosts } = require('./db_queries/post'); 

const app = express();
const PORT = 3000;

// --------------------------------------------------------------------------------
// MIDDLEWARE CONFIGURATION
// --------------------------------------------------------------------------------

// 1. Body Parser
app.use(bodyParser.urlencoded({ extended: true }));

// 🔥 NEW: Serve static files from the 'public' directory
app.use(express.static('public'));

// 2. Session Setup
app.use(session({
    secret: 'my_super_secure_auth_key_for_project_2800', 
    resave: false, 
    saveUninitialized: false, 
    cookie: { 
        maxAge: 1000 * 60 * 60 * 24, // 24 hours 
        secure: false 
    }
}));

// Set the view engine to EJS
app.set('view engine', 'ejs'); 

// --------------------------------------------------------------------------------
// PUBLIC ROUTES
// --------------------------------------------------------------------------------

// GET /: Home Page (Displays all posts)
app.get('/', async (req, res) => {
    try {
        // Fetch all posts from the DB (Read All Task)
        const posts = await getAllPosts();
        
        // Check login status
        const loggedIn = !!req.session.user;
        const userRole = loggedIn ? req.session.user.role : null;
        const username = loggedIn ? req.session.user.username : null;

        res.render('index', { 
            message: 'Welcome to the Blog Platform!', 
            loggedIn: loggedIn,
            userRole: userRole,
            username: username,
            posts: posts // Pass the posts array to the view
        });
    } catch (err) {
        console.error("Error loading homepage:", err);
        res.render('index', { 
            message: 'Error loading posts.', 
            loggedIn: !!req.session.user,
            username: req.session.user ? req.session.user.username : null,
            posts: [] 
        });
    }
});

// 🔥 NEW: GET /search - Route to handle search submissions
app.get('/search', async (req, res) => {
    // Get the search query parameter from the URL (?q=keyword)
    const keyword = req.query.q; 
    let searchResults = [];

    if (keyword && keyword.trim() !== '') {
        try {
            // Call the new database search function
            searchResults = await searchPosts(keyword);
        } catch (err) {
            console.error("Error running search query:", err);
            // Handle the error gracefully
        }
    }

    const loggedIn = !!req.session.user;
    const username = loggedIn ? req.session.user.username : null;

    res.render('search_results', { // Renders the new view
        keyword: keyword,
        results: searchResults,
        loggedIn: loggedIn,
        username: username,
        message: `Search Results for "${keyword}"`
    });
});


const authRoutes = require('./routes/auth');         
const dashboardRoutes = require('./routes/dashboard'); 
const postRoutes = require('./routes/post'); // Import the post routes
const profileRoutes = require('./routes/profile');

// Use routes
app.use('/', authRoutes);      
app.use('/', dashboardRoutes); 
app.use('/', postRoutes); // Connect create-post and read-one-post routes
app.use('/profile', profileRoutes);


app.listen(PORT, () => {
    console.log(`Server running on port ${3000}`);
});