// npm installs
import mongoose from "mongoose";

// project imports
import PostMessage from "../models/posts.model.js";


/** --------------------------------------------------------------------------
 * @route   POST api/posts
 * @desc    CreatePosts.
 * @access  Public
 * -------------------------------------------------------------------------- */
export const createPosts = async(req, res) => {
    const post    = req.body;
    const newPost = new PostMessage({ ...post, creator: req.userId, createdAt: new Date().toISOString() });
    
    try {
        await newPost.save();
        res.status(201).json(newPost);
    }
    catch(error) {
        res.status(409).json({ message: error.message });
    }
}


/** --------------------------------------------------------------------------
 * @route   GET api/posts
 * @desc    GetPosts.
 * @access  Private 
 * -------------------------------------------------------------------------- */
export const getPosts = async(req, res) => {
    const { page } = req.query;

    try {
        const LIMIT      = 6;
        // Get Starting Index of every page for pagination.
        const startIndex = (Number(page) - 1) * LIMIT;
        const total      = await PostMessage.countDocuments({});
        const posts      = await PostMessage.find().sort({_id: -1}).limit(LIMIT).skip(startIndex);

        res.status(200).json({ data: posts, currentPage: Number(page), numberOfPages: Math.ceil(total/LIMIT) });
    }
    catch(error) {
        res.status(404).json({ message: error.message });
    }
}


/** --------------------------------------------------------------------------
 * @route   GET api/posts
 * @desc    Fetch a post by a keyword or tag.
 * @access  Private 
 * -------------------------------------------------------------------------- */
export const getPostsBySearch = async (req, res) => { 
    const { searchQuery, tags } = req.query;
    
    try {
        // Find post using search words and tags.
        const title = new RegExp(searchQuery, "i");
        const posts = await PostMessage.find({ $or: [{ title: title }, {tags: {$in: tags.split(',')}}] })
        res.status(200).json({ data: posts });
    } 
    catch (error) {
        res.status(404).json({ message: error.message });
    }
}


/** --------------------------------------------------------------------------
 * @route   GET /api/post
 * @desc    Fetch all existing Posts.
 * @access  Public
 * -------------------------------------------------------------------------- */
export const getPost = async(req, res) => {
    const { id } = req.params;

    try {
        const post = await PostMessage.findById(id);
        res.status(200).json(post);
    } 
    catch (error) {
        res.status(404).json({ message: error.message });
    }
}


/** --------------------------------------------------------------------------
 * @route   PUT /api/posts/:id
 * @desc    Update info on a specific post.
 * @access  Private 
 * -------------------------------------------------------------------------- */
export const updatePosts = async(req, res) => {
    const { id: _id } = req.params;
    const post        = req.body;
    
    if (!mongoose.Types.ObjectId.isValid(_id)) {
        return res.status(404).send('No post with that id');
    }

    const updatedPost = await PostMessage.findByIdAndUpdate(_id, post, { new: true });
    res.json(updatedPost);
}


/** --------------------------------------------------------------------------
 * @route   GET /api/posts/:id
 * @desc    Delete specific post.
 * @access  Private 
 * -------------------------------------------------------------------------- */
export const deletePosts = async(req, res) => {
    const { id } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(404).send('No post with that id');
    }

    await PostMessage.findByIdAndDelete(id);
    res.json('Post Deleted Successfully');
}


/** --------------------------------------------------------------------------
 * @route   PUT /api/posts/:id/likePost
 * @desc    Update the Like on a post.
 * @access  Private 
 * -------------------------------------------------------------------------- */
export const likePosts = async(req, res) => {
    const { id } = req.params;

    if (!req.userId) { 
        return res.json({ message: "Unauthenticated"}); 
    }
    if (!mongoose.Types.ObjectId.isValid(id)) { 
        return res.status(404).send(`No post with that ${id}`); 
    }

    const post   = await PostMessage.findById(id);
    const index  = post.likes.findIndex((id) => id === String(req.userId));
    
    if (index === -1) { 
        post.likes.push(req.userId); 
    }
    else { 
        post.likes = post.likes.filter((id) => id !== String(req.userId)); 
    }

    const updatedPost = await PostMessage.findByIdAndUpdate(id, post, { new: true });
    res.json(updatedPost);
}


/** --------------------------------------------------------------------------
 * @route   POST /api/posts/:id/commentPost
 * @desc    Add a comment to a specific post.
 * @access  Private
 * -------------------------------------------------------------------------- */
export const commentPost = async(req, res) => {
    const { id    }   = req.params;
    const { value }   = req.body;

    const post        = await PostMessage.findById(id);
    post.comments.push(value);

    const updatedPost = await PostMessage.findByIdAndUpdate(id, post, { new: true })
    res.json(updatedPost);
}