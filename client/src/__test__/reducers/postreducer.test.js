import postReducer from '../../reducers/posts.reducers';


// ============================================================================
// Validate Posts Reducer functionality.
// ============================================================================
describe('|--------------------- posts.reducer.js ---------------------|', () => {
    const initialState = { isLoading: true, posts: [] };

    const samplePosts = [
        { _id: '1', title: 'First Post', likes: [], comments: [] },
        { _id: '2', title: 'Second Post', likes: [], comments: [] },
    ];

    test('should return the initial state when passed undefined state', () => {
        expect(postReducer(undefined, {})).toEqual(initialState);
    });

    // =====================
    // LOADING
    // =====================
    test('should handle START_LOADING', () => {
        const state = { isLoading: false, posts: [] };
        const action = { type: 'START_LOADING' };
        expect(postReducer(state, action)).toEqual({ isLoading: true, posts: [] });
    });

    test('should handle END_LOADING', () => {
        const action = { type: 'END_LOADING' };
        expect(postReducer(initialState, action)).toEqual({ isLoading: false, posts: [] });
    });

    // =====================
    // CREATE
    // =====================
    test('should handle CREATE', () => {
        const newPost = { _id: '3', title: 'New Post' };
        const action = { type: 'CREATE', payload: newPost };
        const state = { isLoading: false, posts: [samplePosts[0]] };

        expect(postReducer(state, action)).toEqual({
            isLoading: false,
            posts: [samplePosts[0], newPost],
        });
    });

    // =====================
    // READ
    // =====================
    test('should handle FETCH_POST', () => {
        const action = { type: 'FETCH_POST', payload: { post: samplePosts[0] } };
        expect(postReducer(initialState, action)).toEqual({
            ...initialState,
            post: samplePosts[0],
        });
    });

    test('should handle FETCH_ALL', () => {
        const payload = {
            data: samplePosts,
            currentPage: 1,
            numberOfPages: 3,
        };
        const action = { type: 'FETCH_ALL', payload };

        expect(postReducer(initialState, action)).toEqual({
            isLoading: true,
            posts: samplePosts,
            currentPage: 1,
            numberOfPages: 3,
        });
    });

    test('should handle FETCH_BY_SEARCH', () => {
        const action = { type: 'FETCH_BY_SEARCH', payload: { data: [samplePosts[1]] } };
        expect(postReducer(initialState, action)).toEqual({
            ...initialState,
            posts: [samplePosts[1]],
        });
    });

    // =====================
    // UPDATE, LIKE, COMMENT
    // =====================
    test.each(['UPDATE', 'LIKE', 'COMMENT'])('should handle %s', (actionType) => {
        const updatedPost = { _id: '1', title: 'Updated Title', likes: ['user1'], comments: ['Nice!'] };
        const state = { isLoading: false, posts: samplePosts };
        const action = { type: actionType, payload: updatedPost };

        const result = postReducer(state, action);
        expect(result.posts[0]).toEqual(updatedPost);
        expect(result.posts[1]).toEqual(samplePosts[1]); // Ensures other posts stay untouched
    });

    // =====================
    // DELETE
    // =====================
    test('should handle DELETE', () => {
        const state = { isLoading: false, posts: samplePosts };
        const action = { type: 'DELETE', payload: '1' };

        expect(postReducer(state, action)).toEqual({
            isLoading: false,
            posts: [samplePosts[1]],
        });
    });

});
