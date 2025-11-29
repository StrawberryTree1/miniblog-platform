// routes/post.js
const express = require('express');
const router = express.Router();
// Import the database functions
const { createPost, getPostById, updatePost, deletePost } = require('../db_queries/post'); 
// 🔥 FIX: Import both comment functions
const { createComment, getCommentsByPostId } = require('../db_queries/comment'); 

// Middleware to ensure the user is logged in
function requireLogin(req, res, next) {
    if (req.session.user) {
        next(); // checks if user is logged in
    } else {
        // if not --> redirects to log in
        res.render('login', { 
            message: 'You must be logged in to create a post.', 
            error: true 
        });
    }
}

// Middleware to check if current user is post author or admin 
async function isPostAuthorOrAdmin(req, res, next) {
    if (!req.session.user) {
        return res.redirect('/login');
    }

    const postId = req.params.id;
    const currentUserId = req.session.user.id;
    const currentUserRole = req.session.user.role; // Assumes admin or user role is in session

    try {
        // gets post data 
        const post = await getPostById(postId);

        if (!post) { // checks if post exists
            // FIX: Ensure error page also handles login status
            const loggedIn = !!req.session.user;
            return res.status(404).render('error', { message: 'Post not found.', loggedIn: loggedIn });
        }

        // authorization: 
        const isAuthor = post.owner_id === currentUserId; // checks if current user is the author 
        const isAdmin = currentUserRole === 'admin'; //checks if current user is an admin
        
        if (isAuthor || isAdmin) {
            req.post = post; // Attach post data for subsequent handlers
            next(); 
        } else {
            // access denied message
            res.status(403).render('error', { 
                message: 'You are not authorized to edit or delete this post.',
                loggedIn: true 
            });
        }
    } catch (err) {
        console.error("Authorization check error:", err);
        res.status(500).render('error', { message: 'Server error during authorization check' });
    }
}

// GET /create-post: Display the post creation form (PROTECTED)
router.get('/create-post', requireLogin, (req, res) => {
    res.render('create_post', { 
        message: null, 
        error: false, 
        username: req.session.user.username 
    });
});

// POST /create-post: Process the form submission (PROTECTED)
router.post('/create-post', requireLogin, async (req, res) => {
    const { title, content } = req.body;
    const authorId = req.session.user.id; 

    if (!title || !content) {
        return res.render('create_post', { 
            message: 'Title and content are required.', 
            error: true,
            username: req.session.user.username 
        });
    }

    try {
        await createPost(authorId, title, content);
        // On successful creation, redirect to the dashboard
        res.redirect('/dashboard?postCreated=true');
    } catch (dbErr) {
        console.error("Database error creating post:", dbErr);
        res.render('create_post', { 
            message: 'An error occurred while saving the post.', 
            error: true,
            username: req.session.user.username 
        });
    }
});

// GET /post/:id/edit: displays edited form of post
router.get('/post/:id/edit', isPostAuthorOrAdmin, (req, res) => {
    res.render('edit_post', {
        post: req.post, // post data --> isPostAuthorOrAdmin middleware
        message: null,
        error: false,
        username: req.session.user.username 
    });
});

// POST /post/:id/edit: edit form submission
router.post('/post/:id/edit', isPostAuthorOrAdmin, async (req, res) => {
    const postId = req.params.id;
    const { title, content } = req.body;

    if (!title || !content) {
        return res.render('edit_post', { 
            post: req.post, 
            message: 'Title and content are required.', 
            error: true,
            username: req.session.user.username 
        });
    }
    
    //error messages for post edit
    try {
        await updatePost(postId, title, content);
        res.redirect(`/post/${postId}?updated=true`);
    } catch (dbErr) {
        console.error("Database error updating post:", dbErr);
        res.render('edit_post', { 
            post: req.post,
            message: 'An error occurred while saving changes.', 
            error: true,
            username: req.session.user.username 
        });
    }
});

// GET /post: id/delete: displays the confirmation page 
router.get('/post/:id/delete', isPostAuthorOrAdmin, (req, res) => {
    res.render('delete_confirm', { 
        post: req.post,
        username: req.session.user ? req.session.user.username : null
    });
});

// POST /post/:id/delete: process deletion
router.post('/post/:id/delete', isPostAuthorOrAdmin, async (req, res) => {
    const postId = req.params.id;
    
    try {
        await deletePost(postId);
        res.redirect('/dashboard?postDeleted=true');
    } catch (dbErr) {
        console.error("Database error deleting post:", dbErr);
        res.render('error', { 
            message: 'An error occurred while deleting the post.', 
            loggedIn: true 
        });
    }
});

// ----------------------------------------------------------------------
// POST route to handle comment submission
// ----------------------------------------------------------------------
router.post('/post/:id/comment', requireLogin, async (req, res) => {
    const postId = req.params.id; 
    const authorId = req.session.user.id; 
    const { commentContent } = req.body; 

    if (!commentContent || commentContent.trim().length === 0) {
        return res.redirect(`/post/${postId}?commentError=empty`); 
    }

    try {
        await createComment(postId, authorId, commentContent);
        res.redirect(`/post/${postId}?commentAdded=true`); 
    } catch (dbErr) {
        console.error("Database error creating comment:", dbErr);
        res.status(500).render('error', { 
            message: 'An error occurred while saving your comment.', 
            loggedIn: true 
        });
    }
});

// ----------------------------------------------------------------------
// GET /post/:id: Read One Post (Public)
// ----------------------------------------------------------------------
router.get('/post/:id', async (req, res) => {
    const postId = req.params.id;
    
    // 🔥 FIX: Initialize message variables and check query params
    const { updated, postDeleted, commentAdded, commentError } = req.query;

    let statusMessage = null; // Initialize to null
    let isError = false;      // Initialize to false

    if (updated) {
        statusMessage = 'Post updated successfully!';
    } else if (postDeleted) {
        statusMessage = 'Post deleted successfully!';
    } else if (commentAdded) {
        statusMessage = 'Comment posted successfully!';
    } else if (commentError === 'empty') {
        statusMessage = 'Comment cannot be empty. Please try again.';
        isError = true;
    }
    // END FIX: Message handling

    try {
        const post = await getPostById(postId);
        
        if (!post) {
            // If post not found, ensure error page has login status
            const loggedIn = !!req.session.user;
            return res.status(404).render('error', { message: 'Post not found', loggedIn: loggedIn });
        }
        
        // Fetch the comments for the post
        const comments = await getCommentsByPostId(postId);

        // Check login status for navigation bar
        const loggedIn = !!req.session.user;
        const userRole = loggedIn ? req.session.user.role : null;

        //determies if edit and delete links are shown
        let canModify = false;
        if (loggedIn) {
            // compares author's user with logged in user
            const isAuthor = post.owner_id === req.session.user.id;
            const isAdmin = userRole === 'admin';
            canModify = isAuthor || isAdmin;
        }

        res.render('post', { 
            post: post,
            comments: comments, 
            loggedIn: loggedIn,
            userRole: userRole,
            canModify: canModify,
            // 🔥 FIX: Always pass message and error to the EJS view
            message: statusMessage,
            error: isError
        });
    } catch (err) {
        console.error("Error fetching post or comments:", err);
        res.status(500).render('error', { message: 'Server error loading post and comments' });
    }
});

module.exports = router;