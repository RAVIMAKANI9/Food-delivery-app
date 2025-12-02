import React, { createContext, useState, useEffect } from 'react';

export const SessionContext = createContext();

export const SessionProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [accessToken, setAccessToken] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const checkSession = async () => {
            try {
                const token = localStorage.getItem('accessToken');
                if (token) {
                    setAccessToken(token);
                    const response = await fetch('http://localhost:5001/api/auth/profile', {
                        method: 'GET',
                        headers: {
                            'Authorization': `Bearer ${token}`,
                        },
                    });

                    if (response.ok) {
                        const data = await response.json();
                        setUser(data.user);
                    } else if (response.status === 401) {
                        localStorage.removeItem('accessToken');
                        setAccessToken(null);
                    }
                }
            } catch (err) {
                console.error('Error checking session:', err);
            } finally {
                setLoading(false);
            }
        };

        checkSession();
    }, []);

    const login = async (email, password) => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch('http://localhost:5001/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({ email, password }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || 'Login failed');
            }

            const data = await response.json();
            setAccessToken(data.accessToken);
            setUser(data.user);
            localStorage.setItem('accessToken', data.accessToken);
            return true;
        } catch (err) {
            setError(err.message);
            return false;
        } finally {
            setLoading(false);
        }
    };

    const register = async (fullName, email, password) => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch('http://localhost:5001/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ fullName, email, password }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || 'Registration failed');
            }

            return true;
        } catch (err) {
            setError(err.message);
            return false;
        } finally {
            setLoading(false);
        }
    };

    const logout = async () => {
        try {
            await fetch('http://localhost:5001/api/auth/logout', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                },
                credentials: 'include',
            });
        } catch (err) {
            console.error('Error logging out:', err);
        } finally {
            setUser(null);
            setAccessToken(null);
            localStorage.removeItem('accessToken');
        }
    };

    const refreshAccessToken = async () => {
        try {
            const response = await fetch('http://localhost:5001/api/auth/refresh', {
                method: 'POST',
                credentials: 'include',
            });

            if (response.ok) {
                const data = await response.json();
                setAccessToken(data.accessToken);
                localStorage.setItem('accessToken', data.accessToken);
                return data.accessToken;
            } else {
                localStorage.removeItem('accessToken');
                setAccessToken(null);
                setUser(null);
                return null;
            }
        } catch (err) {
            console.error('Error refreshing token:', err);
            return null;
        }
    };

    return (
        <SessionContext.Provider value={{
            user,
            accessToken,
            loading,
            error,
            login,
            register,
            logout,
            refreshAccessToken,
            isAuthenticated: !!user && !!accessToken,
        }}>
            {children}
        </SessionContext.Provider>
    );
};
