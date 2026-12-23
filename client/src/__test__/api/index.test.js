// npm installs
import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';

// project imports
import { createPosts,
         fetchPost,
         fetchPosts,
         fetchPostsBySearch,
         likePosts,
         commentPost,
         updatePosts,
         deletePosts,
         signIn,
         signUp } from '../../api/index';


// =====================
// Mocks
// =====================

// Mock axios.
jest.mock('axios', () => {
    const actualAxios = jest.requireActual('axios');
    const mockInstance = actualAxios.create({ baseURL: '/api' });

    const mockedAxios = {
        ...actualAxios,
        create: jest.fn(() => mockInstance),
    };

    return {
        __esModule: true,
        ...mockedAxios,
        default: mockedAxios,
    };
});

// ============================================================================
// Validate API Service & Interceptors functionality.
// ============================================================================
describe('|--------------------- app/index.js ---------------------|', () => {

    let mock;
    
    // =====================
    // -- Hook to mock axios before all tests.
    // =====================
    beforeAll(() => {
        const apiInstance = axios.create();
        mock = new MockAdapter(apiInstance);
    });

    // =====================
    // -- Hook to reset before each test.
    // =====================
    beforeEach(() => {
        mock.reset();
        localStorage.clear();
    });

    // =====================
    // -- Hook to reset after each test.
    // =====================
    afterAll(() => {
        mock.restore();
    });

    // =====================================================
    // INTERCEPTOR TESTS
    // =====================================================
    describe('Request Interceptor (Auth Token)', () => {
        it('attaches Bearer token to Authorization header when profile exists in localStorage', async () => {
            expect.assertions(1);
            const fakeToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9';
            localStorage.setItem('profile', JSON.stringify({ token: fakeToken }));

            mock.onGet('/posts/123').reply((config) => {
                expect(config.headers.Authorization).toBe(`Bearer ${fakeToken}`);
                return [200, { id: '123' }];
            });

            await fetchPost('123');
        });

        it('does not attach Authorization header when localStorage has no profile', async () => {
            expect.assertions(1);
            mock.onGet('/posts/123').reply((config) => {
                expect(config.headers.Authorization).toBeUndefined();
                return [200, { id: '123' }];
            });

            await fetchPost('123');
        });
    });

    // =====================================================
    // POSTS CREATE
    // =====================================================
    describe('createPosts', () => {
        it('sends a POST request to /posts with newPost data', async () => {
            const newPost = { title: 'Test Post', message: 'Hello World' };
            mock.onPost('/posts', newPost).reply(201, { data: newPost });

            const response = await createPosts(newPost);
            expect(response.status).toBe(201);
            expect(response.data).toEqual({ data: newPost });
        });
    });

    // =====================================================
    // POSTS READ
    // =====================================================
    describe('Posts Read Operations', () => {
        it('fetchPost sends a GET request to /posts/:id', async () => {
            mock.onGet('/posts/abc').reply(200, { _id: 'abc', title: 'Single Post' });

            const response = await fetchPost('abc');
            expect(response.status).toBe(200);
            expect(response.data._id).toBe('abc');
        });

        it('fetchPosts sends a GET request with the page query parameter', async () => {
            mock.onGet('/posts?page=2').reply(200, { data: [], currentPage: 2 });

            const response = await fetchPosts(2);
            expect(response.status).toBe(200);
            expect(response.data.currentPage).toBe(2);
        });

        it('fetchPostsBySearch formats query params properly when search term is provided', async () => {
            const query = { search: 'react', tags: 'js,frontend' };
            mock.onGet('/posts/search?searchQuery=react&tags=js,frontend').reply(200, { data: [] });

            const response = await fetchPostsBySearch(query);
            expect(response.status).toBe(200);
        });

        it('fetchPostsBySearch defaults searchQuery to "none" when search is empty', async () => {
            const query = { search: '', tags: 'nodejs' };
            mock.onGet('/posts/search?searchQuery=none&tags=nodejs').reply(200, { data: [] });

            const response = await fetchPostsBySearch(query);
            expect(response.status).toBe(200);
        });
    });

    // =====================================================
    // POSTS UPDATE
    // =====================================================
    describe('Posts Update Operations', () => {
        it('likePosts sends a PATCH request to /posts/:id/likePost', async () => {
            mock.onPatch('/posts/123/likePost').reply(200, { likes: ['user1'] });

            const response = await likePosts('123');
            expect(response.status).toBe(200);
            expect(response.data.likes).toContain('user1');
        });

        it('commentPost sends a POST request to /posts/:id/commentPost with { value }', async () => {
            mock.onPost('/posts/123/commentPost', { value: 'Great post!' }).reply(200, {
                comments: ['Great post!'],
            });

            const response = await commentPost('Great post!', '123');
            expect(response.status).toBe(200);
            expect(response.data.comments).toContain('Great post!');
        });

        it('updatePosts sends a PATCH request to /posts/:id with updated payload', async () => {
            const updatedData = { title: 'Updated Title' };
            mock.onPatch('/posts/123', updatedData).reply(200, updatedData);

            const response = await updatePosts('123', updatedData);
            expect(response.status).toBe(200);
            expect(response.data.title).toBe('Updated Title');
        });
    });

    // =====================================================
    // POSTS DELETE
    // =====================================================
    describe('deletePosts', () => {
        it('sends a DELETE request to /posts/:id', async () => {
            mock.onDelete('/posts/123').reply(200, { message: 'Post deleted successfully' });

            const response = await deletePosts('123');
            expect(response.status).toBe(200);
            expect(response.data.message).toBe('Post deleted successfully');
        });
    });

    // =====================================================
    // AUTH CREATE
    // =====================================================
    describe('Auth Operations', () => {
        it('signIn sends a POST request to /user/signin with formData', async () => {
            const credentials = { email: 'test@example.com', password: 'password123' };
            mock.onPost('/user/signin', credentials).reply(200, { token: 'jwt-token' });

            const response = await signIn(credentials);
            expect(response.status).toBe(200);
            expect(response.data.token).toBe('jwt-token');
        });

        it('signUp sends a POST request to /user/signup with formData', async () => {
            const registrationData = {
                firstName: 'Jane',
                lastName: 'Doe',
                email: 'jane@example.com',
                password: 'password123',
            };
            mock.onPost('/user/signup', registrationData).reply(201, { token: 'new-jwt-token' });

            const response = await signUp(registrationData);
            expect(response.status).toBe(201);
            expect(response.data.token).toBe('new-jwt-token');
        });
    });
    
});
