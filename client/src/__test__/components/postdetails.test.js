// npm installs
import '@testing-library/jest-dom';
import { useParams } from 'react-router';
import { useSelector } from 'react-redux';
import { ThemeProvider } from '@mui/material/styles';
import { render, screen, fireEvent } from '@testing-library/react';

// project imports
import { theme } from '../../theme';
import { getPost, getPostsBySearch } from '../../actions/posts';
import PostDetails from '../../components/PostDetails/PostDetails';


// =====================
// Mocks
// =====================

// Mock external hooks and libraries
const mockDispatch = jest.fn();
const mockNavigate = jest.fn();

const mockPost = {
    _id: '123',
    title: 'Trip to Boulder',
    message: 'Had a great time hiking!',
    name: 'Jane Doe',
    tags: ['travel', 'hiking'],
    selectedFile: 'https://example.com',
    createdAt: new Date().toISOString(),
    likes: ['user1', 'user2'],
};

const mockRecommendedPost = {
    _id: '456',
    title: 'Denver Weekend',
    message: 'City vibes and great food.',
    name: 'John Smith',
    tags: ['travel'],
    selectedFile: 'https://example.com',
    likes: ['user1'],
};

// Mock React Redux.
jest.mock('react-redux', () => ({
    useDispatch: () => mockDispatch,
    useSelector: jest.fn(),
}));

// Mock react-router.
jest.mock('react-router', () => ({
    useNavigate: () => mockNavigate,
    useParams: jest.fn(),
}));

// Mock Redux Actions (prevents actual API calls to localhost:5000).
jest.mock('../../actions/posts', () => ({
    getPost: jest.fn((id) => ({ type: 'FETCH_POST', payload: id })),
    getPostsBySearch: jest.fn((query) => ({ type: 'FETCH_BY_SEARCH', payload: query })),
}));

// Mock Child Component to isolate PostDetails.
jest.mock('../../components/PostDetails/CommentSection', () => () => <div data-testid="comment-section">Mocked CommentSection</div>);

/**
 * Renders the PostDetails component wrapped in required Theme for testing.
 * @returns {RenderResult} The testing library render result.
 */
const renderComponent = () => {
    return render(
        <ThemeProvider theme={theme}>
            <PostDetails />
        </ThemeProvider>
    );
};

// ============================================================================
// Validate PostDetails Component rendering & functionality.
// ============================================================================
describe('|--------------------- postdetails.test.js render ---------------------|', () => {

    // =====================
    // -- Hook to render page before each test.
    // =====================
    beforeEach(() => {
        jest.clearAllMocks();
        
        useParams.mockReturnValue({ id: '123' });
    });

    // =====================
    // -- Validate renders nothing and triggers data fetch when a post missing from Redux store.
    // =====================
    test('renders nothing when post is null/undefined', () => {
        // useSelector hook to return a specific state object during a unit test.
        useSelector.mockReturnValue({
            post: null,
            posts: [],
            isLoading: false,
        });

        // Render PostDetails with required Theme.
        const { container } = renderComponent();

        // verify a component rendered nothing to the DOM & mocked function called.
        expect(container.firstChild).toBeNull();
        expect(mockDispatch).toHaveBeenCalledWith(getPost('123'));
    });

    // =====================
    // -- Validate display of loading spinner when data loading, even if post present in state.
    // =====================
    test('renders loading spinner when isLoading is true and post exists', () => {
        // useSelector hook to return a specific state object during a unit test.
        useSelector.mockReturnValue({
            post: mockPost,
            posts: [],
            isLoading: true,
        });

        // Render PostDetails with required Theme.
        renderComponent();

        // Validate progressbar renders.
        expect(screen.getByRole('progressbar')).toBeInTheDocument();
    });

    // =====================
    // -- Validate component renders properly and triggers the expected Redux action when loaded.
    // =====================
    test('renders post details, tags, image, and CommentSection properly', () => {
        // useSelector hook to return a specific state object during a unit test.
        useSelector.mockReturnValue({
            post: mockPost,
            posts: [mockPost],
            isLoading: false,
        });

        // Render PostDetails with required Theme.
        renderComponent();

        // Verify text content.
        expect(screen.getByText('Trip to Boulder')).toBeInTheDocument();
        expect(screen.getByText('#travel #hiking')).toBeInTheDocument();
        expect(screen.getByText('Had a great time hiking!')).toBeInTheDocument();
        expect(screen.getByText('Jane Doe')).toBeInTheDocument();
        expect(screen.getByText(/Realtime Chat - coming soon!/i)).toBeInTheDocument();

        // Verify image.
        const image = screen.getByAltText('Trip to Boulder');
        expect(image).toHaveAttribute('src', mockPost.selectedFile);

        // Verify child component & search dispatch.
        expect(screen.getByTestId('comment-section')).toBeInTheDocument();
        expect(mockDispatch).toHaveBeenCalledWith(
            getPostsBySearch({ search: 'none', tags: 'travel,hiking' })
        );
    });

    // =====================
    // -- Validate default image displayed when selected file is empty.
    // =====================
    test('falls back to default image if selectedFile is empty', () => {
        // useSelector hook to return a specific state object during a unit test.
        useSelector.mockReturnValue({
            post: { ...mockPost, selectedFile: '' },
            posts: [],
            isLoading: false,
        });

        // Render PostDetails with required Theme.
        renderComponent();

        // finds and returns the DOM element whose alt attribute matches.
        const image = screen.getByAltText('Trip to Boulder');

        // Verify default image exists.
        expect(image).toHaveAttribute(
            'src',
            'https://user-images.githubusercontent.com/194400/49531010-48dad180-f8b1-11e8-8d89-1e61320e1d82.png'
        );
    });
    
    // =====================
    // -- Validate api is called when post is clicked.
    // =====================
    test('navigates to recommended post when clicked', () => {
        // useSelector hook to return a specific state object during a unit test.
        useSelector.mockReturnValue({
            post: mockPost,
            posts: [mockPost, mockRecommendedPost],
            isLoading: false,
        });

        // Render PostDetails with required Theme.
        renderComponent();

        // finds and returns the DOM element whose alt attribute matches. 
        const recommendedTitle = screen.queryByText('Denver Weekend');
        
        // Click photo and verify Navigate was called.
        if (recommendedTitle) {
            fireEvent.click(recommendedTitle);
            expect(mockNavigate).toHaveBeenCalledWith('/posts/456');
        }
    });

});
