/**
 * @fileoverview Routes for managing Users resources.
 * Base path: /api/users
 */

// npm installs
import express from 'express';

// project imports
import { signin, signup } from '../controllers/user.controller.js';


// create a new router object which is an isolated instance of middleware and routing functions.
const router = express.Router();

/**
 * @route   POST /api/signin
 * @desc    Sign in User.
 * @body    { title: String (required), description: String }
 */
router.post('/signin', signin);

/**
 * @route   POST /api/signup
 * @desc    Create a new User.
 * @body    { title: String (required), description: String }
 */
router.post('/signup', signup);


// Default exports used because we are exporting a single primary variable from this module.
export default router;