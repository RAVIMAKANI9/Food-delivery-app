import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../hooks/useSession';
import { useBriefs } from '../hooks/useBriefs';
import './Dashboard.css';

const Dashboard = () => {
    const navigate = useNavigate();
    const { user, accessToken, logout, isAuthenticated } = useSession();
    const {
        briefs,
        pagination,
        quota,
        loading,
        error,
        fetchBriefs,
        createBrief,
        updateBrief,
        deleteBrief,
        exportBrief,
    } = useBriefs();

    const [showCreateForm, setShowCreateForm] = useState(false);
    const [showEditForm, setShowEditForm] = useState(false);
    const [currentBrief, setCurrentBrief] = useState(null);
    const [formData, setFormData] = useState({ title: '', content: '' });
    const [sortBy, setSortBy] = useState('createdAt');
    const [sortOrder, setSortOrder] = useState('desc');

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }

        if (accessToken) {
            fetchBriefs(accessToken, 1, 10, sortBy, sortOrder);
        }
    }, [isAuthenticated, accessToken, navigate, fetchBriefs, sortBy, sortOrder]);

    const handleCreateBrief = async (e) => {
        e.preventDefault();
        if (!formData.title.trim() || !formData.content.trim()) {
            alert('Title and content are required');
            return;
        }

        const success = await createBrief(accessToken, formData.title, formData.content);
        if (success) {
            setFormData({ title: '', content: '' });
            setShowCreateForm(false);
        }
    };

    const handleEditBrief = async (e) => {
        e.preventDefault();
        const success = await updateBrief(accessToken, currentBrief._id, formData.title, formData.content);
        if (success) {
            setFormData({ title: '', content: '' });
            setShowEditForm(false);
            setCurrentBrief(null);
        }
    };

    const handleDeleteBrief = async (id) => {
        if (window.confirm('Are you sure you want to delete this brief?')) {
            await deleteBrief(accessToken, id);
        }
    };

    const handleExportBrief = async (id, format) => {
        await exportBrief(accessToken, id, format);
    };

    const openEditForm = (brief) => {
        setCurrentBrief(brief);
        setFormData({ title: brief.title, content: brief.content });
        setShowEditForm(true);
    };

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    const handlePageChange = (newPage) => {
        fetchBriefs(accessToken, newPage, pagination.limit, sortBy, sortOrder);
    };

    const canCreateMore = quota && quota.briefsUsed < quota.briefsQuota;

    if (!isAuthenticated) {
        return <div className="dashboard-loading">Loading...</div>;
    }

    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <h1>Dashboard</h1>
                <div className="user-info">
                    <span>{user?.fullName}</span>
                    <button onClick={handleLogout}>Logout</button>
                </div>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="quota-section">
                <h3>Quota Status</h3>
                {quota ? (
                    <div className="quota-display">
                        <p>
                            Briefs Used: <strong>{quota.briefsUsed}/{quota.briefsQuota}</strong>
                        </p>
                        {!canCreateMore && (
                            <div className="quota-exceeded">
                                You have reached your quota limit. Please upgrade your plan to create more briefs.
                            </div>
                        )}
                        <div className="quota-bar">
                            <div
                                className="quota-fill"
                                style={{ width: `${(quota.briefsUsed / quota.briefsQuota) * 100}%` }}
                            ></div>
                        </div>
                    </div>
                ) : (
                    <p>Loading quota information...</p>
                )}
            </div>

            <div className="controls-section">
                {canCreateMore && (
                    <button
                        className="btn-primary"
                        onClick={() => {
                            setShowCreateForm(!showCreateForm);
                            setShowEditForm(false);
                        }}
                    >
                        {showCreateForm ? 'Cancel' : 'Create New Brief'}
                    </button>
                )}
                <div className="sort-controls">
                    <label>Sort by:</label>
                    <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                        <option value="createdAt">Date Created</option>
                        <option value="updatedAt">Date Updated</option>
                        <option value="title">Title</option>
                    </select>
                    <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
                        <option value="desc">Descending</option>
                        <option value="asc">Ascending</option>
                    </select>
                </div>
            </div>

            {showCreateForm && (
                <form className="brief-form" onSubmit={handleCreateBrief}>
                    <h3>Create New Brief</h3>
                    <input
                        type="text"
                        placeholder="Brief Title"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        required
                    />
                    <textarea
                        placeholder="Brief Content"
                        value={formData.content}
                        onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                        required
                        rows="6"
                    ></textarea>
                    <button type="submit" disabled={loading}>
                        {loading ? 'Creating...' : 'Create'}
                    </button>
                </form>
            )}

            {showEditForm && currentBrief && (
                <form className="brief-form" onSubmit={handleEditBrief}>
                    <h3>Edit Brief</h3>
                    <input
                        type="text"
                        placeholder="Brief Title"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        required
                    />
                    <textarea
                        placeholder="Brief Content"
                        value={formData.content}
                        onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                        required
                        rows="6"
                    ></textarea>
                    <button type="submit" disabled={loading}>
                        {loading ? 'Updating...' : 'Update'}
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setShowEditForm(false);
                            setCurrentBrief(null);
                            setFormData({ title: '', content: '' });
                        }}
                    >
                        Cancel
                    </button>
                </form>
            )}

            <div className="briefs-section">
                <h2>Your Briefs</h2>
                {loading && !briefs.length ? (
                    <p className="loading">Loading briefs...</p>
                ) : briefs.length === 0 ? (
                    <p className="no-briefs">No briefs yet. Create one to get started!</p>
                ) : (
                    <>
                        <div className="briefs-list">
                            {briefs.map((brief) => (
                                <div key={brief._id} className="brief-card">
                                    <h4>{brief.title}</h4>
                                    <p className="brief-content">{brief.content.substring(0, 100)}...</p>
                                    <p className="brief-date">
                                        Created: {new Date(brief.createdAt).toLocaleDateString()}
                                    </p>
                                    <div className="brief-actions">
                                        <button
                                            className="btn-edit"
                                            onClick={() => openEditForm(brief)}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            className="btn-export-md"
                                            onClick={() => handleExportBrief(brief._id, 'md')}
                                        >
                                            Export MD
                                        </button>
                                        <button
                                            className="btn-export-json"
                                            onClick={() => handleExportBrief(brief._id, 'json')}
                                        >
                                            Export JSON
                                        </button>
                                        <button
                                            className="btn-delete"
                                            onClick={() => handleDeleteBrief(brief._id)}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="pagination">
                            <button
                                onClick={() => handlePageChange(pagination.page - 1)}
                                disabled={pagination.page === 1}
                            >
                                Previous
                            </button>
                            <span>
                                Page {pagination.page} of {pagination.pages}
                            </span>
                            <button
                                onClick={() => handlePageChange(pagination.page + 1)}
                                disabled={pagination.page === pagination.pages}
                            >
                                Next
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
