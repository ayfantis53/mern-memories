// npm installs
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router';
import { ThemeProvider } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { render, screen } from '@testing-library/react';

// project imports
import { theme } from '../../theme';
import { getPosts } from '../../actions/posts';
import Paginate from '../../components/Paginate/Paginate';


// =====================
// Mocks
// =====================

// Mock React-Redux.
jest.mock('react-redux', () => ({
  useDispatch: jest.fn(),
  useSelector: jest.fn(),
}));

// Mock Redux Actions (prevents actual API calls to localhost:5000).
jest.mock('../../actions/posts', () => ({
  getPosts: jest.fn(),
}));

/**
 * Renders the Navbar component wrapped in required Theme and Router providers for testing.
 * @returns {RenderResult} The testing library render result.
 */
const renderComponent = (props = {}) => {
    return render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <Paginate {...props} />
        </MemoryRouter>
      </ThemeProvider>
    );
  };

// ============================================================================
// Validate Home Component rendering & functionality.
// ============================================================================
describe('|--------------------- paginate.test.js render ---------------------|', () => {

    const mockDispatch = jest.fn();

    // =====================
    // -- Hook to render page before each test.
    // =====================
    beforeEach(() => {
        jest.clearAllMocks();

        useDispatch.mockReturnValue(mockDispatch);

        // Default mock state for state.posts
        useSelector.mockImplementation((selector) => selector({
                posts: { numberOfPages: 5 },
            })
        );
    });

    // =====================
    // -- Validate getPost action gets dispatched.
    // =====================
    test('dispatches getPosts action on mount when page prop is provided', () => {
        // Render Paginate component with required Theme and Router providers.
        renderComponent({ page: 2 });

        // Validate dispatch.
        expect(getPosts).toHaveBeenCalledTimes(1);
        expect(getPosts).toHaveBeenCalledWith(2);
        expect(mockDispatch).toHaveBeenCalledTimes(1);
    });

    // =====================
    // -- Validate dispatch not called when no page prop.
    // =====================
    test('does NOT dispatch getPosts when page prop is undefined or falsy', () => {
        // Render Paginate component with required Theme and Router providers.
        renderComponent({});

        // Validate NO dispatch.
        expect(getPosts).not.toHaveBeenCalled();
        expect(mockDispatch).not.toHaveBeenCalled();
    });

    // =====================
    // -- Validate render of correct page links (1-5) from numberOfPages value from mock Redux store.
    // =====================
    test('renders pagination items based on numberOfPages from Redux store', () => {
        renderComponent({ page: 1 });

        // MUI Pagination renders navigation buttons for pages 1 through 5
        expect(screen.getByRole('link', { name: 'page 1' })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Go to page 5' })).toBeInTheDocument();
    });

    // =====================
    // -- Validate component auto-highlights page 1 as active page if no specific page number is provided.
    // =====================
    test('defaults active page to 1 when page prop is missing or invalid', () => {
        // Render Paginate component with required Theme and Router providers.
        renderComponent({});

        const pageOneButton = screen.getByRole('link', { name: 'page 1' });
        expect(pageOneButton).toHaveAttribute('aria-current', 'page');
    });

    // =====================
    // -- Validate component properly handles page prop passed as string (e.g. '3' instead 3) and highlights page as currently active.
    // =====================
    test('sets the correct active page when a string page prop is passed', () => {
        // Render Paginate component with required Theme and Router providers.
        renderComponent({ page: '3' });

        const pageThreeButton = screen.getByRole('link', { name: 'page 3' });
        expect(pageThreeButton).toHaveAttribute('aria-current', 'page');
    });

    // =====================
    // -- UI test checks pagination button for page 2 renders as accessible link pointing to /posts?page=2.
    // =====================
    test('renders pagination items as Links pointing to the correct /posts?page= URL', () => {
        renderComponent({ page: 1 });

        const pageTwoLink = screen.getByRole('link', { name: 'Go to page 2' });
        expect(pageTwoLink).toHaveAttribute('href', '/posts?page=2');
    });
    
    // =====================
    // Validate that the Paginate component fetches new data (getPosts) whenever its page prop changes.
    // =====================
    test('re-dispatches getPosts when the page prop updates', () => {
        // Render Paginate component with required Theme and Router providers.
        const { rerender } = renderComponent({ page: 1 });

        // Validate dispatch called once.
        expect(getPosts).toHaveBeenCalledWith(1);

        rerender(
            <ThemeProvider theme={theme}>
                <MemoryRouter>
                <Paginate page={4} />
                </MemoryRouter>
            </ThemeProvider>
        );

        // Validate dispatch called more.
        expect(getPosts).toHaveBeenCalledTimes(2);
        expect(getPosts).toHaveBeenLastCalledWith(4);
    });

});
