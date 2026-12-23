// npm installs
import { jwtDecode } from 'jwt-decode';
import { Button } from '@mui/material';
import { useDispatch } from 'react-redux';
import { useNavigate, useLocation } from 'react-router';
import { useState, useEffect, useCallback } from 'react';

// project imports
import * as Styled from './Navbar.styles';
import memoriesLogo from '../../images/memories-Logo.png';
import memoriesText from '../../images/memories-Text.png';


/**
 * Safely retrieves and parses the stored user profile from localStorage.
 *
 * @returns {Object|null} The parsed user profile object if found and valid, 
 * or null if not found or if a parsing/storage error occurs.
 */
const getStoredUser = () => {
    try {
        const storedProfile = localStorage.getItem('profile');
        return storedProfile ? JSON.parse(storedProfile) : null;
    } catch (error) {
        console.error('Error parsing profile from localStorage:', error);
        return null;
    }
};

/** ----------------------------------------------------------------------------------------
 * 
 * @returns the header with links to authentication and home
 * ----------------------------------------------------------------------------------------*/
export default function Navbar() {
    
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const [user, setUser] = useState(getStoredUser);
    
    //  Stabilize logout by removing location.pathname from dependencies
    const logout = useCallback(() => {
        localStorage.removeItem('profile');
        dispatch({ type: 'LOGOUT' });
        setUser(null);

        // Read the current path directly instead of relying on the hook dependency
        if (window.location.pathname !== '/auth') {
            navigate('/auth', { replace: true });
        }
    }, [dispatch, navigate]);

    useEffect(() => {
        const currentUser = getStoredUser();
        const token = currentUser?.token;

        if (token) {
            try {
                const decodedToken = jwtDecode(token);

                if (decodedToken.exp * 1000 < Date.now()) {
                    logout();
                    // Stop execution so we don't call setUser(currentUser) below.
                    return; 
                }
            } catch (error) {
                console.error('Invalid token:', error);
                logout();
                return;
            }
        }

        // Only update state if the user data actually changed to prevent unnecessary re-renders.
        setUser((prevUser) => {
            if (JSON.stringify(prevUser) !== JSON.stringify(currentUser)) {
                return currentUser;
            }
            return prevUser;
        });
    }, [location, logout]);

    return (
        <Styled.NavBar color='inherit' >
            {/** HOME PAGE BUTTON LINK AND SITE LOGO */}
            <Styled.HomeLink to='/'>
                <Styled.Img src={memoriesText} alt='Memories'/>
                <Styled.Img src={memoriesLogo} alt='icon'    />
            </Styled.HomeLink>
            {/** USERNAME LOGO AND USER LOGO & SIGN IN/OUT BUTTON */}
            <Styled.Tools>
                {user ? (
                    <Styled.Div>
                        {/** FIRST INITIAL AVATAR LOGO */}
                        <Styled.UserIcon alt={user?.result.name} src={user?.result.imageUrl}> 
                            {user.result.name.charAt(0)} 
                        </Styled.UserIcon>
                        {/** USERNAME */}
                        <Styled.Username variant='h6'>
                             {user?.result.name} 
                        </Styled.Username>
                        {/** LOGOUT BUTTON */}
                        <Styled.LogoutBtn variant='contained' color='secondary' onClick={logout}> 
                            Logout 
                        </Styled.LogoutBtn>
                    </Styled.Div>
                ) : (
                    /** SIGN IN BUTTON */
                    <Button component={Styled.HomeLink} to='/auth' variant='contained' color='primary'> 
                        Sign In 
                    </Button>
                )}
            </Styled.Tools>
        </Styled.NavBar>
    );
};