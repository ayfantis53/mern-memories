// npm installs
import '@testing-library/jest-dom'
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router';
import { ThemeProvider } from '@mui/material';
import userEvent from '@testing-library/user-event';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { render, screen, fireEvent } from '@testing-library/react';

// project imports
import { theme } from '../../theme';
import { store } from '../../app/store';
import Form from '../../components/Form/Form';


const google_client_id = process.env.REACT_APP_GOOGLE_CLIENT_ID;

// ============================================================================
// Validate Auth Form rendering without any user logged in.
// ============================================================================
describe('|--------------------- memory-form.test.js render without user ---------------------|', () => {

    // =====================
    // -- Hook to render page before each test.
    // =====================
    beforeEach(async () => {
        const mockFunction = jest.fn();

        // render page.
        render(
            <Provider store={store}>
                <ThemeProvider theme={theme}>
                    <GoogleOAuthProvider clientId={google_client_id}>
                        <BrowserRouter>
                            <Form currentId={'currentId'} setCurrentId={mockFunction}/>
                        </BrowserRouter>
                    </GoogleOAuthProvider>
                </ThemeProvider>
            </Provider>
        );

        /** provide an empty implementation for window.alert. */
        // remember the jsdom alert.
        window.alert = () => {}; 
    });

    // =====================
    // -- Hook to cleanup tests.
    // =====================
    afterEach(() => {
        // Clean up localStorage and mocks after each test
        localStorage.clear();
        jest.clearAllMocks();
    });

    // =====================
    // -- Validate page renders correctly.
    // =====================
    test('renders Form Memory page', () => {
        expect(screen.getByText("Please Sign in to create posts and see others posts")).toBeInTheDocument();
    });
});


// ============================================================================
// Validate Auth Form rendering with a user logged in.
// ============================================================================
describe('|--------------------- memory-form.test.js render with user ---------------------|', () => {

    // Create the mock function.
    const mockSetCurrentId = jest.fn();

    // =====================
    // -- Hook to render page before each test.
    // =====================
    beforeEach(async () => {
        // Set a valid user in localStorage before each test.
        const mockUser = {
            result: {
                name: 'Jane Doe',
                email: 'jane@example.com',
                _id: '12345',
            },
            token: 'fake-jwt-token',
        };

        localStorage.setItem('profile', JSON.stringify(mockUser));

        // render page.
        render(
            <Provider store={store}>
                <ThemeProvider theme={theme}>
                <GoogleOAuthProvider clientId={google_client_id}>
                    <BrowserRouter>
                    <Form currentId={0} setCurrentId={mockSetCurrentId} />
                    </BrowserRouter>
                </GoogleOAuthProvider>
                </ThemeProvider>
            </Provider>
        );

        /** provide an empty implementation for window.alert. */
        // remember the jsdom alert.
        window.alert = () => {}; 
    });

    // =====================
    // -- Hook to cleanup tests.
    // =====================
    afterEach(() => {
        // Clean up localStorage and mocks after each test
        localStorage.clear();
        jest.clearAllMocks();
    });

    // =====================
    // -- Validate inputs are empty.
    // =====================
    test('Inputs Initially empty', () => { 
        // Find input fields.
        const titleInputElement   = screen.getByRole('textbox', { name: /title/i });
        const messageInputElement = screen.getByRole('textbox', { name: /message/i });
        const tagsInputElement    = screen.getByRole('textbox', { name: /tags/i });

        // Verify inputs are empty or properly initialized.
        expect(titleInputElement.value).toBe('');
        expect(messageInputElement.value).toBe('');
        expect(tagsInputElement.value).toBe('');
    });

    // =====================
    // -- Validate inputs to textFields populate correctly.
    // =====================
    test('Input populate correctly Memory form fields', () => {
        // Find input fields.
        const titleInputElement   = screen.getByRole('textbox', { name: /title/i });
        const messageInputElement = screen.getByRole('textbox', { name: /message/i });
        const tagsInputElement    = screen.getByRole('textbox', { name: /tags/i });

        // Enter in a text.
        userEvent.type(titleInputElement,   "Title Test");
        userEvent.type(messageInputElement, "Message Test");
        userEvent.type(tagsInputElement,    "tag_test");

        // Verify that text showed up in input textbox.
        expect(titleInputElement.value).toBe('Title Test');
        expect(messageInputElement.value).toBe('Message Test');
        expect(tagsInputElement.value).toBe('tag_test');
    });

    // =====================
    // -- Add "Submit" button is responsive.
    // =====================
    test('Validate "Submit" button is being called when pressed', () => {
        // Mock onSubmit button.
        const handleSubmitMock = jest.fn();
        screen.getByTestId('memory-form').onsubmit = handleSubmitMock;

        // Select button.
        fireEvent.click(screen.getByRole("button", { name: "Submit" }));

        // Verify that button calls onsubmit.
        expect(handleSubmitMock).toHaveBeenCalled();
    });
    
});