import React, { createContext, useState, useCallback } from 'react';

export const BriefsContext = createContext();

export const BriefsProvider = ({ children }) => {
    const [briefs, setBriefs] = useState([]);
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 10,
        total: 0,
        pages: 0,
    });
    const [quota, setQuota] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchBriefs = useCallback(async (accessToken, page = 1, limit = 10, sortBy = 'createdAt', order = 'desc') => {
        if (!accessToken) return;

        setLoading(true);
        setError(null);
        try {
            const response = await fetch(
                `http://localhost:5001/api/briefs?page=${page}&limit=${limit}&sortBy=${sortBy}&order=${order}`,
                {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${accessToken}`,
                    },
                }
            );

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || 'Failed to fetch briefs');
            }

            const data = await response.json();
            setBriefs(data.briefs);
            setPagination(data.pagination);
            setQuota(data.quota);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    const createBrief = useCallback(async (accessToken, title, content) => {
        if (!accessToken) return false;

        setLoading(true);
        setError(null);
        try {
            const response = await fetch('http://localhost:5001/api/briefs', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${accessToken}`,
                },
                body: JSON.stringify({ title, content }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || 'Failed to create brief');
            }

            const data = await response.json();
            setBriefs([data.brief, ...briefs]);
            if (quota) {
                setQuota({
                    ...quota,
                    briefsUsed: quota.briefsUsed + 1,
                });
            }
            return true;
        } catch (err) {
            setError(err.message);
            return false;
        } finally {
            setLoading(false);
        }
    }, [briefs, quota]);

    const updateBrief = useCallback(async (accessToken, briefId, title, content) => {
        if (!accessToken) return false;

        setLoading(true);
        setError(null);
        try {
            const response = await fetch(`http://localhost:5001/api/briefs/${briefId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${accessToken}`,
                },
                body: JSON.stringify({ title, content }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || 'Failed to update brief');
            }

            const data = await response.json();
            setBriefs(briefs.map(b => b._id === briefId ? data.brief : b));
            return true;
        } catch (err) {
            setError(err.message);
            return false;
        } finally {
            setLoading(false);
        }
    }, [briefs]);

    const deleteBrief = useCallback(async (accessToken, briefId) => {
        if (!accessToken) return false;

        setLoading(true);
        setError(null);
        try {
            const response = await fetch(`http://localhost:5001/api/briefs/${briefId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                },
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || 'Failed to delete brief');
            }

            setBriefs(briefs.filter(b => b._id !== briefId));
            return true;
        } catch (err) {
            setError(err.message);
            return false;
        } finally {
            setLoading(false);
        }
    }, [briefs]);

    const exportBrief = async (accessToken, briefId, format) => {
        if (!accessToken) return false;

        try {
            const response = await fetch(
                `http://localhost:5001/api/briefs/${briefId}/export.${format}`,
                {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${accessToken}`,
                    },
                }
            );

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || 'Failed to export brief');
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;

            const brief = briefs.find(b => b._id === briefId);
            const filename = `${brief?.title || 'brief'}.${format}`;
            link.setAttribute('download', filename);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);

            return true;
        } catch (err) {
            setError(err.message);
            return false;
        }
    };

    return (
        <BriefsContext.Provider value={{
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
        }}>
            {children}
        </BriefsContext.Provider>
    );
};
