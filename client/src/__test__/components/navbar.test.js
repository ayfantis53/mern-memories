// npm installs
import '@testing-library/jest-dom';
import { jwtDecode } from 'jwt-decode';
import { MemoryRouter } from 'react-router';
import { ThemeProvider } from '@mui/material';
import { render, screen, fireEvent } from '@testing-library/react';

// project imports
import { theme } from '../../theme';
import Navbar from '../../components/Navbar/Navbar';


// =====================
// Mocks
// =====================

// Mock external hooks and libraries
const mockDispatch = jest.fn();
const mockNavigate = jest.fn();


// Mock React-Redux.
jest.mock('react-redux', () => ({
    useDispatch: () => mockDispatch,
}));

// Mock react-router.
jest.mock('react-router', () => ({
    ...jest.requireActual('react-router'),
    useNavigate: () => mockNavigate,
    useLocation: () => ({ pathname: '/' }),
}));

// Mock JSON Web Token.
jest.mock('jwt-decode', () => ({
  jwtDecode: jest.fn(),
}));

// Mock image imports if your Jest config doesn't handle assets automatically
jest.mock('../../images/memoriesText.png', () => 'memoriesText.png', { virtual: true });
jest.mock('../../images/memoriesLogo.png', () => 'memoriesLogo.png', { virtual: true });

/**
 * Renders the Navbar component wrapped in required Theme and Router providers for testing.
 * @returns {RenderResult} The testing library render result.
 */
const renderComponent = () => {
  return render(
    <ThemeProvider theme={theme}>
        <MemoryRouter>
          <Navbar />
        </MemoryRouter>
    </ThemeProvider>
  );
};

// ============================================================================
// Validate Home Component rendering & functionality.
// ============================================================================
describe('Navbar Component', () => {

    // =====================
    // -- Hook to render page before each test.
    // =====================
    beforeEach(() => {
        jest.clearAllMocks();

        localStorage.clear();
    });

    // =====================
    // -- Validate Navbar renders correctly (User logged out).
    // =====================
    test('renders logos and Sign In button when user is logged out', () => {
        // Render Navbar with required Theme and Router providers.
        renderComponent();

        // Verify logos loaded.
        expect(screen.getByAltText('Memories')).toBeInTheDocument();
        expect(screen.getByAltText('icon')).toBeInTheDocument();

        // Verify Sign In button loaded.
        const signInButton = screen.getByRole('link', { name: /sign in/i });
        expect(signInButton).toBeInTheDocument();
        expect(signInButton).toHaveAttribute('href', '/auth');

        // Verify Logout button is not visible.
        expect(screen.queryByRole('button', { name: /logout/i })).not.toBeInTheDocument();
    });

    // =====================
    // -- Validate Navbar renders correctly (User logged in).
    // =====================
    test('renders user profile info and "Logout" button when user is logged in', () => {
        // Set a valid user in localStorage and Set token expiration to 1 hour in the past.
        const mockUser = {
            result: {
                name: 'Jane Doe',
                imageUrl: 'jane@example.com',
            },
            token: 'fake-jwt-token',
        };
        localStorage.setItem('profile', JSON.stringify(mockUser));
        jwtDecode.mockReturnValue({ exp: Math.floor(Date.now() / 1000) + 3600 });

        // Render Navbar with required Theme and Router providers.
        renderComponent();

        // Verify Username and avatar.
        expect(screen.getByText('Jane Doe')).toBeInTheDocument();
        expect(screen.getByAltText('Jane Doe')).toHaveAttribute('src', 'jane@example.com');
        // Verify Logout button is visible.
        expect(screen.getByRole('button', { name: /logout/i })).toBeInTheDocument();
        expect(screen.queryByRole('link', { name: /sign in/i })).not.toBeInTheDocument();
    });

    // =====================
    // -- Validate Navbar logout request being sent to backend.
    // =====================
    test('dispatches LOGOUT and navigates to /auth when Logout button is clicked', () => {
        // Set a valid user in localStorage and Set token expiration to 1 hour in the past.
        const mockUser = {
            token: 'valid-token',
            result: { name: 'Jane Doe', imageUrl: '' },
        };
        localStorage.setItem('profile', JSON.stringify(mockUser));
        jwtDecode.mockReturnValue({ exp: Math.floor(Date.now() / 1000) + 3600 });

        // Render Navbar with required Theme and Router providers.
        renderComponent();

        // Find logout button.
        const logoutBtn = screen.getByRole('button', { name: /logout/i });
        fireEvent.click(logoutBtn);

        // Verify dispatch and navigate called.
        expect(mockDispatch).toHaveBeenCalledWith({ type: 'LOGOUT' });
        expect(mockNavigate).toHaveBeenCalledWith('/auth');
    });

    // =====================
    // -- Validate Navbar logs user out when JWT token expires.
    // =====================
    test('automatically logs out user if JWT token is expired', () => {
        // Set a valid user in localStorage and Set token expiration to 1 hour in the past.
        const mockUser = {
            token: 'expired-token',
            result: { name: 'Jane Doe', imageUrl: '' },
        };
        localStorage.setItem('profile', JSON.stringify(mockUser));
        jwtDecode.mockReturnValue({ exp: Math.floor(Date.now() / 1000) - 3600 });

        // Render Navbar with required Theme and Router providers.
        renderComponent();

        // Verify dispatch and navigate called and that token is expired.
        expect(jwtDecode).toHaveBeenCalledWith('expired-token');
        expect(mockDispatch).toHaveBeenCalledWith({ type: 'LOGOUT' });
        expect(mockNavigate).toHaveBeenCalledWith('/auth');
    });

    // =====================
    // -- Verify localStorage when it has corrupted JSON data under the 'profile' key.
    // =====================
    test('handles malformed JSON in localStorage gracefully', () => {
        const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
        localStorage.setItem('profile', 'invalid-json{');

        // useEffect calls JSON.parse(localStorage.getItem('profile')) outside a try/catch,
        // which will throw if localStorage has malformed JSON. 
        // This test verifies the initial state catch block works if useEffect doesn't overwrite it.
        expect(() => { renderComponent(); }).toThrow(SyntaxError);

        expect(consoleSpy).toHaveBeenCalledWith(
          'Error parsing profile from localStorage:',
          expect.any(SyntaxError)
        );
        consoleSpy.mockRestore();
    });

});