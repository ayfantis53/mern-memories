// project imports
import { store } from '../../app/store';
import reducers from '../../reducers/reducer';


// ============================================================================
// Validate Redux Store Configuration functionality.
// ============================================================================
describe('|--------------------- store.js redux store config ---------------------|', () => {

    // =====================
    // -- Validate Redux Store Initialization.
    // =====================
    test('should initialize the store successfully', () => {
        expect(store).toBeDefined();
        expect(typeof store.dispatch).toBe('function');
        expect(typeof store.getState).toBe('function');
        expect(typeof store.subscribe).toBe('function');
    });

    // =====================
    // -- Validate Redux Store Initial State.
    // =====================
    test('should have the correct initial state matching the root reducer', () => {
        // Passing undefined and a dummy action returns the default initial state.
        const expectedInitialState = reducers(undefined, { type: '@@INIT' });
        
        expect(store.getState()).toEqual(expectedInitialState);
    });

    // =====================
    // -- Validate Redux Store thunk support.
    // =====================
    test('should support async actions via redux-thunk middleware', async () => {
        const asyncAction = () => async (dispatch, getState) => {
            // Verify thunk passes dispatch and getState properly.
            expect(typeof dispatch).toBe('function');
            expect(typeof getState).toBe('function');

            const result = await Promise.resolve('THUNK_SUCCESS');
            dispatch({ type: 'TEST_ASYNC_ACTION', payload: result });

            return result;
        };

        const actionResult = await store.dispatch(asyncAction());
        expect(actionResult).toBe('THUNK_SUCCESS');
    });

    // =====================
    // -- Validate Redux Store dispatched action works.
    // =====================
    test('should notify subscribers when an action is dispatched', () => {
        const listener = jest.fn();
        const unsubscribe = store.subscribe(listener);

        store.dispatch({ type: 'TEST_ACTION' });
        expect(listener).toHaveBeenCalledTimes(1);

        // Clean up listener.
        unsubscribe();
    });
});
