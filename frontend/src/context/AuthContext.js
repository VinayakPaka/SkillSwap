import React, { createContext, useContext, useReducer, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

// Initial state
const initialState = {
    user: null,
    token: null,
    isLoading: true,
    isAuthenticated: false,
    error: null,
};

// Action types
const AUTH_ACTIONS = {
    SET_LOADING: 'SET_LOADING',
    LOGIN_SUCCESS: 'LOGIN_SUCCESS',
    LOGOUT: 'LOGOUT',
    UPDATE_USER: 'UPDATE_USER',
    SET_ERROR: 'SET_ERROR',
    CLEAR_ERROR: 'CLEAR_ERROR',
};

// Reducer
const authReducer = (state, action) => {
    switch (action.type) {
        case AUTH_ACTIONS.SET_LOADING:
            return { ...state, isLoading: action.payload };
        case AUTH_ACTIONS.LOGIN_SUCCESS:
            return {
                ...state,
                user: action.payload.user,
                token: action.payload.token,
                isAuthenticated: true,
                isLoading: false,
                error: null,
            };
        case AUTH_ACTIONS.LOGOUT:
            return {
                ...initialState,
                isLoading: false,
            };
        case AUTH_ACTIONS.UPDATE_USER:
            return { ...state, user: action.payload };
        case AUTH_ACTIONS.SET_ERROR:
            return { ...state, error: action.payload, isLoading: false };
        case AUTH_ACTIONS.CLEAR_ERROR:
            return { ...state, error: null };
        default:
            return state;
    }
};

// Create context
const AuthContext = createContext(null);

// Provider component
export const AuthProvider = ({ children }) => {
    const [state, dispatch] = useReducer(authReducer, initialState);

    // Load token from storage on app start
    useEffect(() => {
        loadToken();
    }, []);

    const loadToken = async () => {
        try {
            const token = await AsyncStorage.getItem('token');
            if (token) {
                // Set token in API headers
                api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

                try {
                    // Get current user
                    const response = await api.get('/auth/me');
                    dispatch({
                        type: AUTH_ACTIONS.LOGIN_SUCCESS,
                        payload: { user: response.data.user, token },
                    });
                } catch (apiError) {
                    // Backend not available or token invalid - just show login
                    console.log('Could not verify token, showing login screen');
                    await AsyncStorage.removeItem('token');
                    dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
                }
            } else {
                dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
            }
        } catch (error) {
            console.error('Load token error:', error);
            dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
        }
    };

    const login = async (email, password) => {
        try {
            dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });
            dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });

            const response = await api.post('/auth/login', { email, password });
            const { token, user } = response.data;

            // Save token to storage
            await AsyncStorage.setItem('token', token);

            // Set token in API headers
            api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

            dispatch({
                type: AUTH_ACTIONS.LOGIN_SUCCESS,
                payload: { user, token },
            });

            return { success: true };
        } catch (error) {
            const message = error.response?.data?.message || 'Login failed';
            dispatch({ type: AUTH_ACTIONS.SET_ERROR, payload: message });
            return { success: false, error: message };
        }
    };

    const register = async (name, email, password) => {
        try {
            dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });
            dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });

            const response = await api.post('/auth/register', { name, email, password });
            const { token, user } = response.data;

            // Save token to storage
            await AsyncStorage.setItem('token', token);

            // Set token in API headers
            api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

            dispatch({
                type: AUTH_ACTIONS.LOGIN_SUCCESS,
                payload: { user, token },
            });

            return { success: true };
        } catch (error) {
            const message = error.response?.data?.message || 'Registration failed';
            dispatch({ type: AUTH_ACTIONS.SET_ERROR, payload: message });
            return { success: false, error: message };
        }
    };

    const logout = async () => {
        try {
            await AsyncStorage.removeItem('token');
            delete api.defaults.headers.common['Authorization'];
            dispatch({ type: AUTH_ACTIONS.LOGOUT });
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    const updateUser = (user) => {
        dispatch({ type: AUTH_ACTIONS.UPDATE_USER, payload: user });
    };

    const clearError = () => {
        dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });
    };

    return (
        <AuthContext.Provider
            value={{
                ...state,
                login,
                register,
                logout,
                updateUser,
                clearError,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

// Custom hook
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export default AuthContext;
