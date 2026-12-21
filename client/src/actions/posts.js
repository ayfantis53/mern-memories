// project imports
import * as api from '../api/index.js';


/**
 * @desc      Creates a new post, updates the Redux store, and redirects to the new post's page.
 * @route     POST /posts
 * @api.index createPosts
 * 
 * @param     {Object}   post     - The post data to be created.
 * @param     {Function} navigate - React Router navigation function for redirecting.
 * @returns   {Function} Redux Thunk asynchronous action.
 */
export const createPosts = (post, navigate) => async (dispatch) => {
    try {
        // Trigger loading state in the UI before making the API request.
        dispatch({ type: 'START_LOADING' });

        // Send POST request to the backend API to create the new post.
        const { data } = await api.createPosts(post);

        // Save the newly created post data to the Redux store.
        dispatch({ type: 'CREATE', payload: data });

        // Redirect the user to the newly created post's detail page.
        navigate(`/posts/${data._id}`);
    } catch (error) {
        // Log any errors encountered during the creation process.
        console.log(error);
    }
};


/**
 * Fetches a single post by its ID and updates the Redux store.
 *
 * @desc      Retrieve a single post from the API
 * @route     GET /posts/:id
 * @api.index fetchPost
 * 
 * @param     {string|number} id - The unique identifier of the post to fetch.
 * @returns   {Function} A Redux Thunk async action creator.
 */
export const getPost = (id) => async (dispatch) => {
    try {
        // Trigger loading state in the UI before making the network request.
        dispatch({ type: 'START_LOADING' });

        // Call the API endpoint to retrieve the post data by ID.
        const { data } = await api.fetchPost(id);

        // Store the fetched post data in the Redux state.
        dispatch({ type: 'FETCH_POST', payload: { post: data } });

        // Turn off loading state once data is successfully retrieved.
        dispatch({ type: 'END_LOADING' });
    } catch (error) {
        // Log any network or server errors to the console.
        console.log(error.message);
        
        // Turn off the loading state once the data is successfully fetched.
        dispatch({ type: 'END_LOADING' });
    }    
};


/**
 * @desc  Fetches paginated posts from the API and updates the Redux store.
 * @route GET /posts (Note: fetching data usually uses a GET request).
 * @param {number} page - The page number to retrieve.
 */
export const getPosts = (page) => async (dispatch) => {
    try {
        // Trigger the loading state in the UI before the request starts.
        dispatch({ type: 'START_LOADING' });

        // Call the API to fetch posts for the given page and destructure the response.
        const { data: { data, currentPage, numberOfPages } } = await api.fetchPosts(page);
        
        // Send the retrieved posts and pagination details to the Redux store.
        dispatch({ type: 'FETCH_ALL', payload: { data, currentPage, numberOfPages } });

        // Turn off the loading state once the data is successfully fetched.
        dispatch({ type: 'END_LOADING' });
    } catch (error) {
        // Log any errors that occur during the API request.
        console.log(error.message);
        
        // Turn off the loading state once the data is successfully fetched.
        dispatch({ type: 'END_LOADING' });
    }    
};


/**
 * Async Redux Thunk action creator to fetch posts matching a search query.
 * 
 * @desc      Search for posts based on query parameters.
 * @route     GET /posts/search
 * @api.index fetchPostsBySearch
 * 
 * @param     {Object} searchQuery - The search parameters (e.g., search term, tags).
 * @returns   {Function} Async function receiving Redux's dispatch method.
 */
export const getPostsBySearch = (searchQuery) => async (dispatch) => {
    try {
        // Trigger the loading state in the Redux store before making the API request.
        dispatch({ type: 'START_LOADING' });

        // Call the API endpoint and destructure the nested 'data' array from the response.
        const { data: { data } } = await api.fetchPostsBySearch(searchQuery);

        // Send the retrieved search results to the reducer to update the application state.
        dispatch({ type: 'FETCH_BY_SEARCH', payload: { data } });

        // Reset the loading state once the data has been successfully fetched and dispatched.
        dispatch({ type: 'END_LOADING' });
    } catch (error) {
        // Log any API or network errors to the console for debugging.
        console.log(error);
    } 
};


/**
 * Updates an existing post by ID and dispatches the updated data to the Redux store.
 *
 * @desc      updatePosts
 * @route     PATCH /posts/:id/
 * @api.index updatePosts
 *
 * @param {string|number} id   - The unique identifier of the post to update.
 * @param {Object}        post - The updated post data payload.
 * @returns {Function} An asynchronous Redux thunk function that accepts `dispatch`.
 */
export const updatePosts = (id, post) => async (dispatch) => {
    try {
        // Send a PATCH request to the API to update the post and extract the response data.
        const { data } = await api.updatePosts(id, post);

        // Dispatch the 'UPDATE' action to update the post in the Redux state.
        dispatch({ type: 'UPDATE', payload: data });
    } catch (error) {
        // Log any errors encountered during the API request.
        console.log(error.message);
    }    
};


/**
 * @desc      Like or unlike a specific post and update the Redux store
 * @route     PATCH /posts/:id/likePost
 * @api.index likePosts
 * 
 * @param     {string} id - The unique identifier of the post to like.
 * @returns   {Function} Redux thunk async action.
 */
export const likePosts = (id) => async (dispatch) => {
    // Retrieve the logged-in user's profile from local storage (currently unused).
    // const user = JSON.parse(localStorage.getItem('profile'));

    try {
        // Send a PATCH request to the API to toggle the like status on the post.
        const { data } = await api.likePosts(id);

        // Dispatch the updated post data to the Redux reducer.
        dispatch({ type: 'LIKE', payload: data });
    } catch (error) {
        // Log any network or server errors to the console.
        console.log(error);
    }
};


/**
 * Async action creator to add a comment to a specific post.
 * 
 * @desc      Add a comment to a post
 * @route     POST /posts/:id/commentPost (Note: update docblock if route changed from likePost)
 * @api.index commentPost
 * 
 * @param     {string} value - The comment text (or formatted comment string/object).
 * @param     {string} id    - The unique ID of the post being commented on.
 * @returns   {Function} A Redux Thunk function that handles the API call and dispatch.
 */
export const commentPost = (value, id) => async (dispatch) => {
    try {
        // Send the comment value and post ID to the backend API.
        const { data } = await api.commentPost(value, id);

        // Dispatch the updated post object to the Redux reducer to update the UI.
        dispatch({ type: 'COMMENT', payload: data });

        // Return the updated comments array directly to the calling component.
        return data.comments;
    } catch (error) {
        // Log any network or server errors to the console.
        console.log(error);
    }    
};


/**
 * Async Redux action creator to delete a specific post and redirect the user.
 *
 * @desc      deletePosts
 * @route     DELETE /posts/:id/
 * @api.index deletePosts
 * 
 * @param   {string|number} id  - The unique identifier of the post to delete.
 * @param   {Function} navigate - Router navigation function (e.g., from React Router's useNavigate) to redirect after deletion.
 * @returns {Function} An asynchronous thunk function that accepts Redux's `dispatch`.
 */
export const deletePosts = (id, navigate) => async (dispatch) => {
    try {
        // Send a DELETE request to the API to remove the post from the database.
        await api.deletePosts(id);

        // Dispatch the DELETE action to update the Redux store state.
        dispatch({ type: 'DELETE' });

        // Redirect the user back to the home page upon successful deletion.
        navigate('/');
    } catch (error) {
        // Log any API or network errors to the console.
        console.log(error.message);
    }    
};