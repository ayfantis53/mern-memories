/**
 * @fileoverview Routes for managing Posts resources.
 * Base path: /api/posts
 */

// npm installs
import express from 'express';

// project imports
import auth from '../middleware/authMiddleware.js';
import { getPost, 
         getPosts, 
         createPosts, 
         getPostsBySearch, 
         updatePosts, 
         deletePosts, 
         likePosts, 
         commentPost } from '../controllers/posts.controller.js';


// Routes with :id need to be placed after routes with no :id in them.
// create a new router object which is an isolated instance of middleware and routing functions.
const router = express.Router();

/**
 * @route   POST /api/posts/
 * @desc    Creates a new Post.
 * @body    { title: String (required), description: String, duration: Number, date: Date }
 */
router.post('/',                auth, createPosts);

/**
 * @route   GET /api/posts/search
 * @desc    Fetch specific posts by keywords.
 * @access  Public
 */
router.get('/search',           getPostsBySearch );

/**
 * @route   GET /api/posts/
 * @desc    Fetch all Posts.
 * @access  Public
 */
router.get('/',                 getPosts         );

/**
 * @route   GET /api/posts/:id
 * @desc    Fetch a specific Post.
 * @access  Public
 */
router.get('/:id',              getPost          );

/**
 * @route   PUT /api/posts/:id
 * @desc    Updates an existing Post.
 * @access  Public
 */
router.patch('/:id',            auth, updatePosts);

/**
 * @route   DELETE /api/posts/:id
 * @desc    Delete an Post permanently.
 * @access  Public
 */
router.delete('/:id',           auth, deletePosts);

/**
 * @route   PUT /api/posts/:id/likePost
 * @desc    Updates the likes on a specific Post.
 * @access  Public
 */
router.patch('/:id/likePost',   auth, likePosts  );

/**
 * @route   PUT /api/posts/:id/commentPost
 * @desc    Updates the comments on a specific Post.
 * @access  Public
 */
router.post('/:id/commentPost', auth, commentPost);


// Default export because we are exporting a single primary variable from this module.
export default router;