// project imports
import * as api from '../api/index.js';


/**
 * Authenticates an existing user, updates the Redux store, and redirects to the home page.
 *
 * @desc      Sign in an existing user
 * @route     POST /user/signin
 * @api.index signIn
 *
 * @param {Object}   formData - User login credentials (e.g., email and password).
 * @param {Function} navigate - Router navigation function (e.g., React Router's useNavigate).
 * @returns {Function} An async Redux Thunk function that accepts `dispatch`.
 */
export const signIn = (formData, navigate) => async (dispatch) => {
    try {
        // Send login credentials to the backend API and extract the response payload.
        const { data } = await api.signIn(formData);

        // Dispatch the authentication action to save user data/token in the Redux state.
        dispatch({ type: 'AUTH', data });

        // Redirect the user to the home page upon successful login.
        navigate('/');
    } 
    catch (error) {
        // Log any API or network errors to the console.
        console.log(error);
    }
};


/**
 * Registers a new user, updates the Redux auth state, and redirects to the home page.
 *
 * @desc signUp
 * @route POST /user/signup
 * @api.index signUp
 *
 * @param {Object}   formData - The user registration details (e.g., name, email, password).
 * @param {Function} navigate - The React Router navigation function used for redirection.
 * @returns {Function} An asynchronous Redux thunk action that accepts `dispatch`.
 */
export const signUp = (formData, navigate) => async (dispatch) => {
    try {
        // Send a POST request to the signup endpoint with user registration data.
        const { data } = await api.signUp(formData);

        // Dispatch the authentication action to store user data and token in Redux state.
        dispatch({ type: 'AUTH', data });

        // Redirect the user to the home route upon successful registration.
        navigate('/');
    } catch (error) {
        // Log any API or network errors to the console.
        console.log(error);
    }
};