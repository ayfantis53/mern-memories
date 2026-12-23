// npm installs
import '@testing-library/jest-dom';
import { ThemeProvider } from '@mui/material/styles';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

// project imports
import { theme } from '../../theme';
import { commentPost } from '../../actions/posts';
import CommentSection from '../../components/PostDetails/CommentSection';


// =====================
// Mocks
// =====================

// Mock external hooks and libraries.
const mockDispatch = jest.fn();

const mockPost = {
    _id: 'post-123',
    comments: [
        'Alice: Great post!',
        'Bob: Thanks for sharing.'
    ],
};

// Mock React Redux.
jest.mock('react-redux', () => ({
    useDispatch: () => mockDispatch,
}));

// Mock Redux Actions (prevents actual API calls to localhost:5000).
jest.mock('../../actions/posts', () => ({
    commentPost: jest.fn(),
}));

// Helper to wrap the component in your custom MUI ThemeProvider.
const renderComponent = () => {
    return render(
        <ThemeProvider theme={theme}>
            <CommentSection post={mockPost} />
        </ThemeProvider>
    );
};

// ============================================================================
// Validate CommentSection Component rendering & functionality.
// ============================================================================
describe('|--------------------- commentsection.test.js render ---------------------|', () => {

    // =====================
    // -- Hook to render page before each test.
    // =====================
    beforeEach(() => {
        jest.clearAllMocks();
        
        // Mock scrollIntoView (not implemented in JSDOM).
        window.HTMLElement.prototype.scrollIntoView = jest.fn();
        
        // Clear localStorage before each test.
        localStorage.clear();
    });

    // =====================
    // -- Validate component renders correctly.
    // =====================
    test('renders existing comments correctly', () => {
        // Render CommentSection with required Theme.
        renderComponent();

        // Verifies component rendered correctly.
        expect(screen.getByText('Comments')).toBeInTheDocument();
        expect(screen.getByText('- Alice')).toBeInTheDocument();
        expect(screen.getByText(/Great post!/)).toBeInTheDocument();
        expect(screen.getByText('- Bob')).toBeInTheDocument();
        expect(screen.getByText(/Thanks for sharing./)).toBeInTheDocument();
    });

    // =====================
    // -- Validate component renders correctly (User logged out).
    // =====================
    test('hides the comment input form when user is logged out', () => {
        // Render CommentSection with required Theme.
        renderComponent();

        // Verify text and buttons arent visible/usable when a user is logged out.
        expect(screen.queryByText('Write a Comment')).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: /leave comment/i })).not.toBeInTheDocument();
    });

    // =====================
    // -- Validate component renders correctly (User logged in).
    // =====================
    test('shows the comment input form when user is logged in', () => {
        localStorage.setItem('profile', JSON.stringify({ result: { name: 'Charlie' } }));

        // Render CommentSection with required Theme.
        renderComponent();

        // Verify text and buttons arent visible/usable when a user is logged in.
        expect(screen.getByText('Write a Comment')).toBeInTheDocument();
        expect(screen.getByLabelText('Comment')).toBeInTheDocument();
        
        // finds and returns the DOM element whose alt attribute matches.
        const submitButton = screen.getByRole('button', { name: /leave comment/i });

        // Button should be disabled initially when input is empty.
        expect(submitButton).toBeDisabled();
    });

    // =====================
    // -- Validate component submit button works as intended.
    // =====================
    test('dispatches commentPost, updates UI, clears input, and scrolls on submit', async () => {
        localStorage.setItem('profile', JSON.stringify({ result: { name: 'Charlie' } }));

        const updatedComments = [
            ...mockPost.comments,
            'Charlie: Awesome article!'
        ];

        // Mock the resolved value of dispatch(commentPost(...))
        mockDispatch.mockResolvedValueOnce(updatedComments);

        // Render CommentSection with required Theme.
        renderComponent();

        // finds and returns the DOM element whose alt attribute matches.
        const input = screen.getByLabelText('Comment');
        const submitButton = screen.getByRole('button', { name: /leave comment/i });

        // Type a comment.
        fireEvent.change(input, { target: { value: 'Awesome article!' } });
        expect(input.value).toBe('Awesome article!');
        expect(submitButton).toBeEnabled();

        // Submit the comment.
        fireEvent.click(submitButton);

        // Verify the action creator and dispatch were called with expected arguments.
        expect(commentPost).toHaveBeenCalledWith('Charlie: Awesome article!', 'post-123');
        expect(mockDispatch).toHaveBeenCalledTimes(1);

        // Wait for async state updates and DOM changes.
        await waitFor(() => {
            expect(screen.getByText('- Charlie')).toBeInTheDocument();
            expect(screen.getByText(/Awesome article!/)).toBeInTheDocument();
        });

        // Input should be cleared and button disabled again.
        expect(input.value).toBe('');
        expect(submitButton).toBeDisabled();

        // Verify smooth scroll was triggered.
        expect(window.HTMLElement.prototype.scrollIntoView).toHaveBeenCalledWith({
            behavior: 'smooth',
        });
    });

});
