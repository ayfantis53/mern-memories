// npm installs
import '@testing-library/jest-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { ThemeProvider } from '@mui/material/styles';
import { render, screen } from '@testing-library/react';

// project imports
import { theme } from '../../theme';
import Posts from '../../components/Posts/Posts';


// =====================
// Mocks
// =====================

// Mock external hooks and libraries.
const mockSetCurrentId = jest.fn();

// Mock the child <Post /> component to isolate the <Posts /> unit test.
jest.mock('../../components/Posts/Post/Post', () => {
    return function MockPost({ post }) {
        return <div data-testid="mock-post"> {post.title} </div>;
    };
});

/**
 * Custom render helper for testing React components that require Redux and a ThemeProvider.
 *
 * @param {React.ReactElement} ui           - The React component to render.
 * @param {Object} [options={}]             - Optional configuration object.
 * @param {Object} [options.preloadedState] - Initial state for the mock Redux store.
 * @param {Object} [options.store]          - A custom Redux store instance (defaults to a mock store with a static 'posts' reducer).
 * @param {Object} [options.renderOptions]  - Additional options forwarded directly to React Testing Library's `render`.
 * @returns {Object} The return value from React Testing Library's `render` function.
 */
const renderComponent = (
    ui,
    {
        preloadedState = { posts: { posts: [], isLoading: false } },    // Default mock state for the 'posts' slice if none is provided.
        store = configureStore({    // Create a mock Redux store using a pass-through reducer that holds the preloadedState.
            reducer: { posts: (state = preloadedState.posts) => state },
            preloadedState,
        }),
        ...renderOptions            // Capture any remaining React Testing Library render options (e.g., container, baseElement).
    } = {}
) => {
    // Wrapper component that injects the Redux store and UI theme into the component tree.
    function Wrapper({ children }) {
        return (
            <Provider store={store}>
                <ThemeProvider theme={theme}>{children}</ThemeProvider>
            </Provider>
        );
    }

    // Render the target component wrapped in the required context providers.
    return render(ui, { wrapper: Wrapper, ...renderOptions });
};

// ============================================================================
// Validate Posts Component rendering & functionality.
// ============================================================================
describe('|--------------------- posts.test.js render ---------------------|', () => {

    // =====================
    // -- Hook to render page before each test.
    // =====================
    beforeEach(() => {
        jest.clearAllMocks();

        // Clear localStorage before each test.
        localStorage.clear();
    });

    // =====================
    // -- Validate No Posts rendered when posts array is empty.
    // =====================
    test('renders "No Posts" when posts array is empty and isLoading is true', () => {
        // Render CommentSection with required Theme and posts.
        renderComponent(<Posts setCurrentId={mockSetCurrentId} />, {
            preloadedState: {
                posts: { posts: [], isLoading: true },
            },
        });

        // Verify component rendered correctly,
        expect(screen.getByText('No Posts')).toBeInTheDocument();
    });

    // =====================
    // -- Validate Circular progress bar works.
    // =====================
    test('renders loading spinner (CircularProgress) when posts exist and isLoading is true', () => {
        // Render CommentSection with required Theme and posts.
        renderComponent(<Posts setCurrentId={mockSetCurrentId} />, {
            preloadedState: {
                posts: {
                    posts: [{ _id: '1', title: 'Existing Post' }],
                    isLoading: true,
                },
            },
        });

        // Verify component rendered correctly,
        expect(screen.getByRole('progressbar')).toBeInTheDocument();
        expect(screen.queryByText('Existing Post')).not.toBeInTheDocument();
    });
    
    // =====================
    // -- Validate Circular progress bar works.
    // =====================
    test('renders a list of Post components when posts are loaded', () => {
        // Mock 2 posts.
        const mockPosts = [
            { _id: '1', title: 'First Post' },
            { _id: '2', title: 'Second Post' },
        ];

        // Render CommentSection with required Theme and posts.
        renderComponent(<Posts setCurrentId={mockSetCurrentId} />, {
            preloadedState: {
                posts: {
                    posts: mockPosts,
                    isLoading: false,
                },
            },
        });

        // finds and returns the DOM element whose alt attribute matches.
        const renderedPosts = screen.getAllByTestId('mock-post');

        // Verify component rendered correctly,
        expect(renderedPosts).toHaveLength(2);
        expect(screen.getByText('First Post')).toBeInTheDocument();
        expect(screen.getByText('Second Post')).toBeInTheDocument();
    });

});
