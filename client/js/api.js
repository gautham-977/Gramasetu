const API_URL = '/api';

// Utility to handle API responses
const handleResponse = async (response) => {
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
    }
    return data;
};

// API Client
const api = {
    // Auth endpoints
    login: async (credentials) => {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(credentials)
        });
        return handleResponse(res);
    },

    register: async (userData) => {
        const res = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });
        return handleResponse(res);
    },

    // Complaint endpoints
    createComplaint: async (formData, token) => {
        const res = await fetch(`${API_URL}/complaints`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
                // Don't set Content-Type here, browser sets it automatically with boundary for FormData
            },
            body: formData
        });
        return handleResponse(res);
    },

    getComplaints: async (token) => {
        const res = await fetch(`${API_URL}/complaints`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return handleResponse(res);
    },

    getComplaintStats: async (token) => {
        const res = await fetch(`${API_URL}/complaints/stats`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return handleResponse(res);
    },

    updateComplaintStatus: async (id, data, token) => {
        const res = await fetch(`${API_URL}/complaints/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });
        return handleResponse(res);
    }
};

// Utility to show alerts
const showAlert = (elementId, message, type = 'danger') => {
    const el = document.getElementById(elementId);
    if (!el) return;
    
    el.textContent = message;
    el.className = `alert alert-${type}`;
    el.style.display = 'block';
    
    setTimeout(() => {
        el.style.display = 'none';
    }, 5000);
};

// Utility to format dates
const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString('en-IN', options);
};

// Auth token utilities
const getAuthToken = () => localStorage.getItem('token');
const getUserInfo = () => JSON.parse(localStorage.getItem('user') || 'null');
const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/index.html';
};
