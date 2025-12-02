import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSession } from '../hooks/useSession';
import './Signup.css';

const Signup = () => {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [localError, setLocalError] = useState('');
    const navigate = useNavigate();
    const { register, loading } = useSession();

    const handleSignup = async (e) => {
        e.preventDefault();
        setLocalError('');

        if (!fullName || !email || !password) {
            setLocalError("All fields are required!");
            return;
        }

        const success = await register(fullName, email, password);
        if (success) {
            navigate('/login');
        } else {
            setLocalError('Signup failed. Please try again.');
        }
    };

    return (
        <div className="signup">
            <h2>Create an Account</h2>
            {localError && <div style={{ color: 'red', marginBottom: '10px' }}>{localError}</div>}
            <form onSubmit={handleSignup}>
                <input 
                    type="text" 
                    placeholder="Full Name" 
                    value={fullName} 
                    onChange={(e) => setFullName(e.target.value)} 
                    required 
                />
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
                <button type="submit" disabled={loading}>{loading ? 'Creating Account...' : 'Sign Up'}</button>
            </form>
            <Link to="/login" className="login-link">Already have an account? Log In</Link>
        </div>
    );
};

export default Signup;