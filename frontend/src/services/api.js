import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add token to requests
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        console.log('=== API INTERCEPTOR ===');
        console.log('Token from localStorage:', token ? token.substring(0, 20) + '...' : 'NO TOKEN');
        console.log('Request URL:', config.url);
        console.log('Request method:', config.method);
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
            console.log('Authorization header set:', config.headers.Authorization.substring(0, 30) + '...');
        } else {
            console.warn('NO TOKEN FOUND - Request will fail!');
        }
        return config;
    },
    (error) => {
        console.error('Interceptor error:', error);
        return Promise.reject(error);
    }
);

// Auth APIs
export const authAPI = {
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
    getProfile: () => api.get('/auth/profile'),
    updateProfile: (data) => api.put('/auth/profile', data),
};

// Admin APIs
export const adminAPI = {
    // Staff Management
    createStaff: (data) => api.post('/admin/staff', data),
    getAllStaff: () => api.get('/admin/staff'),
    updateStaff: (id, data) => api.put(`/admin/staff/${id}`, data),
    deleteStaff: (id) => api.delete(`/admin/staff/${id}`),

    // Room Management
    createRoom: (data) => api.post('/admin/rooms', data),
    updateRoom: (id, data) => api.put(`/admin/rooms/${id}`, data),
    deleteRoom: (id) => api.delete(`/admin/rooms/${id}`),

    // Dashboard
    getDashboardStats: () => api.get('/admin/dashboard/stats'),
    getAllCustomers: () => api.get('/admin/customers'),
    getAllBookings: () => api.get('/admin/bookings'),
    getAllFeedback: () => api.get('/admin/feedback'),
    getAllPayments: () => api.get('/admin/payments'),

    // Branch Management
    createBranch: (data) => api.post('/admin/branches', data),
    getAllBranches: () => api.get('/admin/branches'),
    getBranch: (id) => api.get(`/admin/branches/${id}`),
    updateBranch: (id, data) => api.put(`/admin/branches/${id}`, data),
    deleteBranch: (id) => api.delete(`/admin/branches/${id}`),

    // AI Analytics
    calculateStaffScores: () => api.post('/admin/analytics/calculate'),
    getStaffPerformanceStats: () => api.get('/admin/analytics/stats'),

    // Settings Management
    getSettings: () => api.get('/admin/settings/'),
    updateSettings: (data) => api.put('/admin/settings/', data),
    getHotelProfile: () => api.get('/admin/settings/profile'),
    updateHotelProfile: (data) => api.put('/admin/settings/profile', data),
    changeAdminPassword: (data) => api.put('/admin/settings/admin-password', data),

    // Feedback
    getAllFeedback: (params) => api.get('/admin/customers/feedback', { params }),
    getCustomerFeedback: (customerId) => api.get(`/admin/customers/${customerId}/feedback`),

    // Dynamic Pricing (AI)
    calculateDynamicPricing: () => api.post('/admin/pricing/calculate'),
    getPricingStats: () => api.get('/admin/pricing/stats'),
    getPricingHistory: (limit = 50) => api.get(`/admin/pricing/history?limit=${limit}`),
    // AI Feedback Analysis
    getFeedbackInsights: () => api.get('/admin/feedback-analysis/insights'),
    getDetailedFeedback: (params) => api.get('/admin/feedback-analysis/all', { params }),
    resolveFeedback: (id) => api.put(`/admin/feedback-analysis/${id}/resolve`),
};

// Customer APIs
export const customerAPI = {
    searchRooms: (params) => api.get('/customer/rooms/search', { params }),
    getRoomDetails: (id) => api.get(`/customer/rooms/${id}`),
    createBooking: (data) => api.post('/customer/bookings', data),
    getMyBookings: (params) => api.get('/customer/bookings', { params }),
    getBookingDetails: (id) => api.get(`/customer/bookings/${id}`),
    cancelBooking: (id) => api.put(`/customer/bookings/${id}/cancel`),
    processPayment: (id, data) => api.post(`/customer/bookings/${id}/payment`, data),
    submitFeedback: (data) => api.post('/customer/feedback', data),
    getMyFeedback: () => api.get('/customer/feedback'),
    getRecommendations: (params) => api.get('/customer/recommendations', { params }),
    trackRecommendationFeedback: (data) => api.post('/customer/recommendations/feedback', data),
    getServiceRecommendations: (params) => api.get('/customer/recommendations/services', { params }),
    addServiceToBooking: (bookingId, data) => api.post(`/customer/bookings/${bookingId}/add-service`, data),
};

// Payment APIs
export const paymentAPI = {
    initiate: (data) => api.post('/payments/initiate', data),
    verify: (data) => api.post('/payments/verify', data),
    getInvoice: (bookingId) => api.get(`/payments/invoices/${bookingId}`),
    getMyPayments: () => api.get('/payments/my-payments'),
};

// Staff APIs
export const staffAPI = {
    getDashboard: () => api.get('/staff/dashboard'),
    getAttendanceStatus: () => api.get('/staff/attendance/status'),
    getAllAttendance: () => api.get('/staff/attendance/all'),
    checkIn: () => api.post('/staff/attendance/check-in'),
    checkOut: () => api.post('/staff/attendance/check-out'),
    getBookings: (params) => api.get('/staff/bookings', { params }),
    getBookingDetails: (id) => api.get(`/staff/bookings/${id}`),
    checkinBooking: (id) => api.put(`/staff/bookings/${id}/checkin`),
    checkoutBooking: (id) => api.put(`/staff/bookings/${id}/checkout`),
    getAllRooms: () => api.get('/staff/rooms'),
    updateRoomAvailability: (id, data) => api.put(`/staff/rooms/${id}/availability`, data),
    getTodayCheckins: () => api.get('/staff/today-checkins'),
    getTodayCheckouts: () => api.get('/staff/today-checkouts'),
    requestShiftSwap: (data) => api.post('/staff/shift-swap', data),
    getShiftSwapRequests: () => api.get('/staff/shift-swap/all'),
    updateShiftSwapStatus: (id, status) => api.patch(`/staff/shift-swap/${id}/status`, { status }),
    assignRoom: (bookingId, roomId) => api.put(`/staff/bookings/${bookingId}/assign-room`, { room_id: roomId }),
    createWalkInBooking: (data) => api.post('/staff/bookings/walk-in', data),

    // Kitchen & Inventory
    getKitchenOrders: (params) => api.get('/staff/kitchen/orders', { params }),
    updateKitchenOrderStatus: (id, status) => api.patch(`/staff/kitchen/orders/${id}/status`, { status }),
    getMenuItems: (params) => api.get('/staff/kitchen/menu', { params }),
    getInventory: () => api.get('/staff/inventory'),
    updateMenuItem: (id, data) => api.patch(`/staff/kitchen/menu/${id}`, data),
    updateInventoryItem: (id, data) => api.patch(`/staff/inventory/${id}`, data),
};

export default api;
