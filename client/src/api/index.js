// npm installs
import axios from 'axios';


// Create a pre-configured Axios instance with a default base URL for all requests.
const API = axios.create({ baseURL: '/api' });

// Request interceptor (middleware): Runs automatically before every outgoing request.
// Checks localStorage for an active user profile and attaches their JWT token to the
// Authorization header so the backend can verify authentication.
API.interceptors.request.use((req) => {
    if (localStorage.getItem('profile')) {
        req.headers.Authorization = `Bearer ${ JSON.parse(localStorage.getItem('profile')).token }`;
    }

    return req;
});

// =====================
// POSTS CREATE
// =====================
export const createPosts        = (newPost, navigate) => API.post('/posts', newPost);            // Send a POST request to create a new post in the database.

// =====================
// POSTS READ
// =====================
export const fetchPost          = (id               ) => API.get(`/posts/${id}`);                // Retrieve a single post by its unique ID.
export const fetchPosts         = (page             ) => API.get(`/posts?page=${page}`);         // Retrieve a paginated list of posts based on the requested page number.
export const fetchPostsBySearch = (searchQuery      ) => API.get(`/posts/search?searchQuery=${searchQuery.search || 'none'}&tags=${searchQuery.tags}`);

// =====================
// POSTS UPDATE
// =====================
export const likePosts          = (id               ) => API.patch(`/posts/${id}/likePost`);     // Toggle a 'like' on a specific post by its ID.
export const commentPost        = (value, id        ) => API.post(`/posts/${id}/commentPost`, { value });   // Add a new comment string (`value`) to a specific post by its ID.
export const updatePosts        = (id, updatePosts  ) => API.patch(`/posts/${id}`, updatePosts); // Update the contents of an existing post by its ID

// =====================
// POSTS DELETE
// =====================
export const deletePosts        = (id, navigate     ) => API.delete(`/posts/${id}`);             // Permanently remove a post from the database by its ID.

// =====================
// AUTH CREATE
// =====================
export const signIn             = (formData        ) => API.post('/user/signin', formData);      // Authenticate an existing user with their credentials (e.g., email and password).
export const signUp             = (formData        ) => API.post('/user/signup', formData);      // Register a new user account with their submitted form details.
