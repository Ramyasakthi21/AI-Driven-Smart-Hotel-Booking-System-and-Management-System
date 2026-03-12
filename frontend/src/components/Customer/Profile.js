import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import './Customer.css';

const Profile = () => {
    const { user, login } = useAuth();
    const { success, error } = useToast();
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        full_name: user?.full_name || '',
        email: user?.email || '',
        phone: user?.phone || '',
        address: user?.address || '',
        password: '' // Optional for updates
    });

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const dataToUpdate = {
                full_name: formData.full_name,
                phone: formData.phone,
                address: formData.address
            };

            if (formData.password) {
                dataToUpdate.password = formData.password;
            }

            const response = await authAPI.updateProfile(dataToUpdate);

            // Update the context if the backend returns the full user
            if (response.data.user) {
                // If the auth context has a way to update just the user object, use it here.
                // Assuming login is used to sync the state or we might needs a 'refreshUser' function.
                // For now, let's assume updateProfile worked and showing success.
            }

            success('Profile updated successfully');
            setFormData(prev => ({ ...prev, password: '' })); // Clear password field
        } catch (err) {
            console.error('Error updating profile:', err);
            error(err.response?.data?.error || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="profile-page">
            <div className="luxury-card" style={{ maxWidth: '600px', margin: '0 auto' }}>
                <h2>My Profile</h2>
                <form onSubmit={handleSubmit} className="profile-form">
                    <div className="form-group" style={{ marginBottom: '20px' }}>
                        <label>Full Name</label>
                        <input
                            type="text"
                            name="full_name"
                            value={formData.full_name}
                            onChange={handleInputChange}
                            required
                        />
                    </div>
                    <div className="form-group" style={{ marginBottom: '20px' }}>
                        <label>Email Address</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            readOnly
                            style={{ backgroundColor: '#f9fafb', cursor: 'not-allowed' }}
                        />
                    </div>
                    <div className="form-group" style={{ marginBottom: '20px' }}>
                        <label>Phone Number</label>
                        <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleInputChange}
                        />
                    </div>
                    <div className="form-group" style={{ marginBottom: '20px' }}>
                        <label>Address</label>
                        <textarea
                            name="address"
                            value={formData.address}
                            onChange={handleInputChange}
                            rows="3"
                            style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--color-border)' }}
                        ></textarea>
                    </div>
                    <div className="form-group" style={{ marginBottom: '30px' }}>
                        <label>Change Password (leave blank to keep current)</label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleInputChange}
                            placeholder="••••••••"
                        />
                    </div>
                    <button
                        type="submit"
                        className="luxury-button"
                        style={{ width: '100%' }}
                        disabled={loading}
                    >
                        {loading ? 'Updating...' : 'Update Profile'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Profile;
