import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSession } from '../hooks/useSession';
import './Login.css';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [localError, setLocalError] = useState('');
    const navigate = useNavigate();
    const { login, loading } = useSession();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLocalError('');

        if (!email || !password) {
            setLocalError('Please enter both email and password.');
            return;
        }

        const success = await login(email, password);
        if (success) {
            navigate('/dashboard');
        } else {
            setLocalError('Invalid email or password.');
        }
    };

    return (
        <div className="login">
            <h2>Login</h2>
            {localError && <div style={{ color: 'red', marginBottom: '10px' }}>{localError}</div>}
            <form onSubmit={handleLogin}>
                <input 
                    type="email" 
                    placeholder="Email" 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    required 
                />
                <input 
                    type="password" 
                    placeholder="Password" 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    required 
                />
                <button type="submit" disabled={loading}>{loading ? 'Logging in...' : 'Login'}</button>
            </form>
            <Link to="/signup" className="signup-link">Create a New Account</Link>
        </div>
    );
};

export default Login;