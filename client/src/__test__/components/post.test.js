// npm installs
import { ThemeProvider } from '@mui/material/styles';
import { render, screen, fireEvent } from '@testing-library/react';

// project imports
import { theme } from '../../theme';
import Post from '../../components/Posts/Post/Post';
import { deletePosts, likePosts } from '../../actions/posts';


// =====================
// Mocks
// =====================

// Mock external hooks and libraries
const mockDispatch = jest.fn();
const mockNavigate = jest.fn();
const mockSetCurrentId = jest.fn();

const mockPost = {
    _id: 'post123',
    name: 'Jane Doe',
    title: 'Exploring Colorado',
    message: 'This is a sample post message that is used to test rendering inside the card component.',
    tags: ['travel', 'nature'],
    likes: ['user456'],
    creator: 'user123',
    createdAt: new Date().toISOString(),
    selectedFile: '',
};

// Mock React-Redux.
jest.mock('react-redux', () => ({
    useDispatch: () => mockDispatch,
}));

// Mock react-router.
jest.mock('react-router', () => ({
    useNavigate: () => mockNavigate,
}));

// Mock Redux Actions (prevents actual API calls to localhost:5000).
jest.mock('../../actions/posts', () => ({
    deletePosts: jest.fn(),
    likePosts: jest.fn(),
}));

/**
 * Renders the PostDetails component wrapped in required Theme for testing.
 * @returns {RenderResult} The testing library render result.
 */
const renderComponent = () => {
    return render(
        <ThemeProvider theme={theme}>
            <Post post={mockPost} setCurrentId={mockSetCurrentId} />
        </ThemeProvider>
    );
};

// ============================================================================
// Validate Post Component rendering & functionality.
// ============================================================================
describe('|--------------------- post.test.js render ---------------------|', () => {

    // =====================
    // -- Hook to render page before each test.
    // =====================
    beforeEach(() => {
        jest.clearAllMocks();
        
        // Clear localStorage before each test.
        localStorage.clear();
    });

    // =====================
    // -- Validate Post defaults to correct image when no image provided.
    // =====================
    test('renders post details accurately and uses backup image when selectedFile is empty', () => {
        // Render Post with required Theme.
        renderComponent();

        // Validate Post rendered correctly.
        expect(screen.getByText('Jane Doe')).toBeInTheDocument();
        expect(screen.getByText('Exploring Colorado')).toBeInTheDocument();
        expect(screen.getByText('#travel #nature')).toBeInTheDocument();
        
        // finds and returns the DOM element whose alt attribute matches.
        const mediaElement = screen.getByTitle('Exploring Colorado');

        // Validate default image via title attribute on PostMedia.
        expect(mediaElement).toHaveStyle(
            'background-image: url(https://user-images.githubusercontent.com/194400/49531010-48dad180-f8b1-11e8-8d89-1e61320e1d82.png)'
        );
    });

    // =====================
    // -- Validate clicking post image brings user to Post details page.
    // =====================
    test('navigates to post details page when media is clicked', () => {
        // Render Post with required Theme.
        renderComponent();

        // finds and returns the DOM element whose alt attribute matches and perform click.
        const mediaElement = screen.getByTitle('Exploring Colorado');
        fireEvent.click(mediaElement);

        // Verifies call was made when clicked on post.
        expect(mockNavigate).toHaveBeenCalledWith('/posts/post123');
    });

    // =====================
    // -- Validate Like button unavailable (User logged out).
    // =====================
    test('disables like button and hides edit/delete buttons when user is logged out', () => {
        // Render Post with required Theme.
        renderComponent();

        // finds and returns the DOM element whose alt attribute matches.
        const likeButton = screen.getByRole('button', { name: /1 Like/i });
        expect(likeButton).toBeDisabled();
        
        // Verifies Delete button is not longer rendered when user logged out.
        expect(screen.queryByRole('button', { name: /Delete/i })).not.toBeInTheDocument();
    });

    // =====================
    // -- Validate Post likes work (User logged in).
    // =====================
    test('allows logged-in user to like a post and updates optimistic UI', () => {
        // Simulate a logged-in user who hasn't liked the post yet
        localStorage.setItem('profile', JSON.stringify({ result: { _id: 'user999' } }));

        // Render Post with required Theme.
        renderComponent();

        // finds and returns the DOM element whose alt attribute matches.
        const likeButton = screen.getByRole('button', { name: /1 Like/i });
        expect(likeButton).not.toBeDisabled();
        // Click the like button.
        fireEvent.click(likeButton);

        // Verifies Redux action was called instead of hitting localhost:5000
        expect(likePosts).toHaveBeenCalledWith('post123');
        expect(mockDispatch).toHaveBeenCalledTimes(1);
        // Verifies local state updated to 2 likes.
        expect(screen.getByText(/2 likes/i)).toBeInTheDocument();
    });

    // =====================
    // -- Validate Post features available (User logged in).
    // =====================
    test('shows Edit and Delete buttons for the post creator and triggers actions', () => {
        // Simulate the creator of the post being logged in
        localStorage.setItem('profile', JSON.stringify({ result: { _id: 'user123' } }));

        // Render Post with required Theme.
        renderComponent();

        // finds and returns the DOM element whose alt attribute matches and click the delete button.
        const deleteButton = screen.getByRole('button', { name: /Delete/i });
        fireEvent.click(deleteButton);

        // Verifies dispatch called.
        expect(deletePosts).toHaveBeenCalledWith('post123', mockNavigate);
        expect(mockDispatch).toHaveBeenCalledTimes(1);

        // finds and returns the DOM element whose alt attribute matches.
        const allButtons = screen.getAllByRole('button');
        // Click Edit (MoreHorizIcon button).
        fireEvent.click(allButtons[0]);

        // Verifies setcurrentId called.
        expect(mockSetCurrentId).toHaveBeenCalledWith('post123');
    });

});
