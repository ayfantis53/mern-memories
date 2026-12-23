// project imports
import authReducer from '../../reducers/auth.reducers';


// ============================================================================
// Validate Authentication Reducer functionality.
// ============================================================================
describe('|--------------------- auth.reducer.js ---------------------|', () => {

    // =====================
    // -- Hook to initialize before each test.
    // =====================
    beforeEach(() => {
      // Clear localStorage before each test.
      localStorage.clear();

      jest.restoreAllMocks();
    });

    // =====================
    // -- Validate initial state with unkown action.
    // =====================
    test('should return the initial state when passed an unknown action', () => {
      const initialState = { authData: null };
      const action = { type: 'UNKNOWN_ACTION' };

      const result = authReducer(undefined, action);

      expect(result).toEqual(initialState);
    });

    // =====================
    // -- Validate Auth action.
    // =====================
    test('should handle AUTH action, update state, and save profile to localStorage', () => {
      const setItemSpy = jest.spyOn(Storage.prototype, 'setItem');
      const mockUserData = {
        result: { id: '123', email: 'test@example.com' },
        token: 'fake-jwt-token',
      };
      const action = { type: 'AUTH', data: mockUserData };

      const result = authReducer({ authData: null }, action);

      // Verify state update.
      expect(result).toEqual({ authData: mockUserData });

      // Verify localStorage side effect.
      expect(setItemSpy).toHaveBeenCalledTimes(1);
      expect(setItemSpy).toHaveBeenCalledWith('profile', JSON.stringify(mockUserData));
      expect(JSON.parse(localStorage.getItem('profile'))).toEqual(mockUserData);
    });

    // =====================
    // -- Validate Logout action.
    // =====================
    test('should handle LOGOUT action, clear state, and clear localStorage', () => {
      const clearSpy = jest.spyOn(Storage.prototype, 'clear');
      localStorage.setItem('profile', JSON.stringify({ token: 'fake-jwt-token' }));

      const currentState = {
        authData: { token: 'fake-jwt-token' },
        loading: true,
        errors: 'Some error',
      };
      const action = { type: 'LOGOUT' };

      const result = authReducer(currentState, action);

      // Verify state reset.
      expect(result).toEqual({
        authData: null,
        loading: false,
        errors: null,
      });

      // Verify localStorage was cleared.
      expect(clearSpy).toHaveBeenCalledTimes(1);
      expect(localStorage.getItem('profile')).toBeNull();
    });
});
