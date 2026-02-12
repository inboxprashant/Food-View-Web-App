import React, { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';

const AuthContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [foodPartner, setFoodPartner] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    // Check if user is authenticated on mount
    useEffect(() => {
        // Try to verify auth by checking if token exists
        // This is a simple check - you could also call a verify endpoint
        const storedUser = localStorage.getItem('user');
        const storedFoodPartner = localStorage.getItem('foodPartner');

        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        if (storedFoodPartner) {
            setFoodPartner(JSON.parse(storedFoodPartner));
        }

        setIsLoading(false);
    }, []);

    const loginUser = (userData) => {
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.removeItem('foodPartner');
        setFoodPartner(null);
    };

    const loginFoodPartner = (partnerData) => {
        setFoodPartner(partnerData);
        localStorage.setItem('foodPartner', JSON.stringify(partnerData));
        localStorage.removeItem('user');
        setUser(null);
    };

    const logoutUser = async () => {
        try {
            await axios.post(
                'http://localhost:3000/api/auth/user/logout',
                {},
                { withCredentials: true }
            );
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            setUser(null);
            localStorage.removeItem('user');
        }
    };

    const logoutFoodPartner = async () => {
        try {
            await axios.post(
                'http://localhost:3000/api/auth/food-partner/logout',
                {},
                { withCredentials: true }
            );
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            setFoodPartner(null);
            localStorage.removeItem('foodPartner');
        }
    };

    const logout = async () => {
        if (user) {
            await logoutUser();
        } else if (foodPartner) {
            await logoutFoodPartner();
        }
    };

    const value = {
        user,
        foodPartner,
        isLoading,
        loginUser,
        loginFoodPartner,
        logoutUser,
        logoutFoodPartner,
        logout,
        isAuthenticated: !!user || !!foodPartner,
        isFoodPartner: !!foodPartner,
        isRegularUser: !!user,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
