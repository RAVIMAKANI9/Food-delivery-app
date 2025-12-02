import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useSession } from '../hooks/useSession';
import './Navbar.css';

const Navbar = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, isAuthenticated, logout } = useSession();
    const simpleNav = ['/', '/login', '/signup', '/admin'].includes(location.pathname);

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    return (
        <div className="navbar">
            <h1>Prime Foods</h1>
            {!simpleNav && (
                <div className="nav-links">
                    <Link to="/homepage">Home</Link>
                    <Link to="/menu">Menu</Link>
                    <Link to="/cart">Cart</Link>
                    <Link to="/order" className="order-button">My Orders</Link>
                    {isAuthenticated ? (
                        <>
                            <Link to="/dashboard" className="profile-button">Dashboard</Link>
                            <Link to="/profile" className="profile-button">Profile</Link>
                            <button onClick={handleLogout} style={{
                                background: 'none',
                                border: 'none',
                                color: 'inherit',
                                cursor: 'pointer',
                                textDecoration: 'underline'
                            }}>Logout</button>
                        </>
                    ) : (
                        <>
                            <Link to="/login">Login</Link>
                            <Link to="/signup">Sign Up</Link>
                        </>
                    )}
                </div>
            )}
        </div>
    );
};

export default Navbar;