// npm installs
import '@testing-library/jest-dom';
import { useDispatch } from 'react-redux';
import { useNavigate, useLocation } from 'react-router';
import { render, screen, fireEvent } from '@testing-library/react';

// project imports
import Home from '../../components/Home/Home';
import { getPostsBySearch } from '../../actions/posts';


// =====================
// Mocks
// =====================

// Mock React-Redux.
jest.mock('react-redux', () => ({
    useDispatch: jest.fn(),
}));

// Mock react-router.
jest.mock('react-router', () => ({
    useNavigate: jest.fn(),
    useLocation: jest.fn(),
}));

// Mock Redux Actions (prevents actual API calls to localhost:5000).
jest.mock('../../actions/posts', () => ({
    getPostsBySearch: jest.fn((query) => ({ type: 'FETCH_BY_SEARCH', payload: query })),
}));

// Mock Child Components to isolate Home component logic.
jest.mock('../../components/Posts/Posts', () => () => <div data-testid="posts-component"> Posts </div>);
jest.mock('../../components/Form/Form', () => () => <div data-testid="form-component"> Form </div>);
jest.mock('../../components/Paginate/Paginate', () => ({ page }) => (
    <div data-testid="pagination-component"> Page: {page}</div>
));


// ============================================================================
// Validate Home Component rendering & functionality.
// ============================================================================
describe('|--------------------- home.test.js render ---------------------|', () => {

    const mockDispatch = jest.fn();
    const mockNavigate = jest.fn();

    // =====================
    // -- Hook to render page before each test.
    // =====================
    beforeEach(() => {
        jest.clearAllMocks();

        useDispatch.mockReturnValue(mockDispatch);
        useNavigate.mockReturnValue(mockNavigate);

        // Default URL state (no query params).
        useLocation.mockReturnValue({ search: '' });
    });

    // =====================
    // -- Validate home and child components render correctly.
    // =====================
    test('renders Home page and all components', () => {
        render(<Home />);

        // Verify Components are properly loaded.
        expect(screen.getByTestId('posts-component')).toBeInTheDocument();
        expect(screen.getByTestId('form-component')).toBeInTheDocument();
        expect(screen.getByTestId('pagination-component')).toHaveTextContent('Page: 1');
        expect(screen.getByLabelText(/Search Memories/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Search Tags/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Search/i })).toBeInTheDocument();
    });

    // =====================
    // -- Validate Pagination taking data from url correctly.
    // =====================
    test('page number from URL query string correctly parsed by Paginate', () => {
        useLocation.mockReturnValue({ search: '?page=3' });
        render(<Home />);

        // Verify pagination displays correct amount of pages.
        expect(screen.getByTestId('pagination-component')).toHaveTextContent('Page: 3');
    });

    // =====================
    // -- Hide pagination when executing a text search.
    // =====================
    test('hides pagination when searchQuery exists in URL', () => {
        useLocation.mockReturnValue({ search: '?searchQuery=vacation' });
        render(<Home />);

        // Verify pagination is gone.
        expect(screen.queryByTestId('pagination-component')).not.toBeInTheDocument();
    });

    // =====================
    // -- Hide pagination when executing a tag search.
    // =====================
    test('hides pagination when tags are added to the search bar', () => {
        render(<Home />);
        expect(screen.getByTestId('pagination-component')).toBeInTheDocument();

        // Find Search text input field.
        const tagInput = screen.getByLabelText(/Search Tags/i);

        // Execute a search query.
        fireEvent.change(tagInput, { target: { value: 'nature' } });
        fireEvent.keyDown(tagInput, { key: 'Enter', code: 'Enter' });

        // Verify pagination is gone.
        expect(screen.queryByTestId('pagination-component')).not.toBeInTheDocument();
    });

    // =====================
    // -- Hide pagination when executing a tag search.
    // =====================
    test('dispatches search and navigates when searching by title and clicking Search', () => {
        render(<Home />);

        // Find Search tags input field.
        const searchInput = screen.getByLabelText(/Search Memories/i);
        const searchButton = screen.getByRole('button', { name: /Search/i });

        // Execute a search query.
        fireEvent.change(searchInput, { target: { value: 'roadtrip' } });
        fireEvent.click(searchButton);

        // Verify dispatch and navigate called and pagination is gone.
        expect(getPostsBySearch).toHaveBeenCalledWith({ search: 'roadtrip', tags: '' });
        expect(mockDispatch).toHaveBeenCalledTimes(1);
        expect(mockNavigate).toHaveBeenCalledWith('/posts/search?searchQuery=roadtrip&tags=');
    });

    // =====================
    // -- Pressing Search sends a request to backend (with only text).
    // =====================
    test('dispatches search and navigates when pressing Enter (keyCode 13) in search input', () => {
        render(<Home />);

        // Find Search text input field.
        const searchInput = screen.getByLabelText(/Search Memories/i);

        // Execute a search query.
        fireEvent.change(searchInput, { target: { value: 'beach' } });
        fireEvent.keyDown(searchInput, { key: 'Enter', code: 'Enter', keyCode: 13 });   // Component checks specifically for e.keyCode === 13.

        // Verify dispatch and navigate called.
        expect(getPostsBySearch).toHaveBeenCalledWith({ search: 'beach', tags: '' });
        expect(mockDispatch).toHaveBeenCalledTimes(1);
        expect(mockNavigate).toHaveBeenCalledWith('/posts/search?searchQuery=beach&tags=');
    });

    // =====================
    // -- Pressing Search sends a request to backend (with only tags).
    // =====================
    test('dispatches search with "none" as searchQuery when searching only by tags', () => {
        render(<Home />);

        // Find Search tags input field.
        const tagInput = screen.getByLabelText(/Search Tags/i);
        const searchButton = screen.getByRole('button', { name: /Search/i });

        // Execute a search query.
        fireEvent.change(tagInput, { target: { value: 'summer' } });    // Add first tag.
        fireEvent.keyDown(tagInput, { key: 'Enter', code: 'Enter' });
        fireEvent.change(tagInput, { target: { value: '2026' } });      // Add second tag.
        fireEvent.keyDown(tagInput, { key: 'Enter', code: 'Enter' });

        fireEvent.click(searchButton);

        // Verify navigate called.
        expect(getPostsBySearch).toHaveBeenCalledWith({ search: '', tags: 'summer,2026' });
        expect(mockNavigate).toHaveBeenCalledWith('/posts/search?searchQuery=none&tags=summer,2026');
    });

    // =====================
    // -- Pressing Search sends a request to backend (with NO text or tags).
    // =====================
    test('navigates to /posts without dispatching when search and tags are empty', () => {
        render(<Home />);

        // Find Search tags input field.
        const searchButton = screen.getByRole('button', { name: /Search/i });

        // Execute a search query.
        fireEvent.click(searchButton);

        // Verify navigate called and dispatch not called.
        expect(mockDispatch).not.toHaveBeenCalled();
        expect(mockNavigate).toHaveBeenCalledWith('/posts');
    });

});