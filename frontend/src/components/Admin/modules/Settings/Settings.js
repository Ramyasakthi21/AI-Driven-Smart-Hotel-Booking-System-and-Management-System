import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../../../services/api';
import { useToast } from '../../../../context/ToastContext';
import './Settings.css';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [hotelProfile, setHotelProfile] = useState({
    name: 'Luxury Grand Hotel',
    address: '123 Luxury Avenue, Beverly Hills, CA 90210',
    phone: '+1 (555) 123-4567',
    email: 'info@luxurygrandhotel.com',
    website: 'www.luxurygrandhotel.com',
    description: 'Experience unparalleled luxury at our award-winning hotel.',
    logo_url: ''
  });

  const [pricingRules, setPricingRules] = useState({
    base_rate: 150,
    weekend_multiplier: 1.5,
    holiday_multiplier: 2.0,
    advance_booking_discount: 0.1,
    cancellation_fee: 50
  });

  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  });

  const [loading, setLoading] = useState(false);
  const { error: toastError, success: toastSuccess } = useToast();

  // Fetch settings data from API
  useEffect(() => {
    fetchSettingsData();
  }, []);

  const fetchSettingsData = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getSettings();
      const settings = response.data.settings;

      // Map backend settings to hotelProfile state
      if (settings) {
        setHotelProfile({
          name: settings.hotel_name?.value || 'Luxury Grand Hotel',
          address: settings.hotel_address?.value || '',
          phone: settings.hotel_phone?.value || '',
          email: settings.hotel_email?.value || '',
          website: settings.hotel_website?.value || '',
          description: settings.hotel_description?.value || '',
          logo_url: settings.hotel_logo_url?.value || ''
        });

        // Map backend settings to pricingRules state
        setPricingRules({
          base_rate: parseFloat(settings.base_rate?.value) || 150,
          weekend_multiplier: parseFloat(settings.weekend_multiplier?.value) || 1.5,
          holiday_multiplier: parseFloat(settings.holiday_multiplier?.value) || 2.0,
          advance_booking_discount: parseFloat(settings.advance_booking_discount?.value) || 0.1,
          cancellation_fee: parseFloat(settings.cancellation_fee?.value) || 50
        });
      }
      setLoading(false);
    } catch (err) {
      console.error('Error fetching settings:', err);
      toastError('Failed to fetch settings data');
      setLoading(false);
    }
  };

  const handleSaveHotelProfile = async () => {
    try {
      setLoading(true);
      // Map frontend keys to backend expected keys
      const profileData = {
        hotel_name: hotelProfile.name,
        hotel_address: hotelProfile.address,
        hotel_phone: hotelProfile.phone,
        hotel_email: hotelProfile.email,
        hotel_website: hotelProfile.website,
        hotel_description: hotelProfile.description,
        hotel_logo_url: hotelProfile.logo_url
      };

      await adminAPI.updateSettings(profileData);
      toastSuccess('Hotel profile updated successfully!');
      setLoading(false);
    } catch (err) {
      console.error('Error saving profile:', err);
      toastError('Failed to update hotel profile');
      setLoading(false);
    }
  };

  const handleSavePricingRules = async () => {
    try {
      setLoading(true);
      await adminAPI.updateSettings(pricingRules);
      toastSuccess('Pricing rules updated successfully!');
      setLoading(false);
    } catch (err) {
      console.error('Error saving pricing:', err);
      toastError('Failed to update pricing rules');
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      toastError('New password and confirmation do not match');
      return;
    }

    try {
      setLoading(true);
      await adminAPI.changeAdminPassword({
        current_password: passwordForm.current_password,
        new_password: passwordForm.new_password
      });
      toastSuccess('Password changed successfully!');
      setPasswordForm({ current_password: '', new_password: '', confirm_password: '' });
      setLoading(false);
    } catch (err) {
      console.error('Error changing password:', err);
      toastError(err.response?.data?.error || 'Failed to change password');
      setLoading(false);
    }
  };

  const handleInputChange = (e, section) => {
    const { name, value } = e.target;
    if (section === 'hotel') {
      setHotelProfile(prev => ({ ...prev, [name]: value }));
    } else if (section === 'pricing') {
      setPricingRules(prev => ({ ...prev, [name]: parseFloat(value) }));
    } else if (section === 'password') {
      setPasswordForm(prev => ({ ...prev, [name]: value }));
    }
  };

  if (loading) {
    return <div className="loading">Loading settings...</div>;
  }

  return (
    <div className="settings-container">
      <div className="settings-header">
        <h1 className="settings-title">System Settings</h1>
      </div>

      <div className="settings-tabs">
        <button
          className={`tab-button ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          Hotel Profile
        </button>
        <button
          className={`tab-button ${activeTab === 'pricing' ? 'active' : ''}`}
          onClick={() => setActiveTab('pricing')}
        >
          Pricing Rules
        </button>
        <button
          className={`tab-button ${activeTab === 'password' ? 'active' : ''}`}
          onClick={() => setActiveTab('password')}
        >
          Change Password
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'profile' && (
          <div>
            <h2>Hotel Profile</h2>
            <div className="form-group">
              <label className="form-label">Hotel Name:</label>
              <input
                type="text"
                name="name"
                className="form-input"
                value={hotelProfile.name}
                onChange={(e) => handleInputChange(e, 'hotel')}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Address:</label>
              <input
                type="text"
                name="address"
                className="form-input"
                value={hotelProfile.address}
                onChange={(e) => handleInputChange(e, 'hotel')}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Phone:</label>
              <input
                type="text"
                name="phone"
                className="form-input"
                value={hotelProfile.phone}
                onChange={(e) => handleInputChange(e, 'hotel')}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email:</label>
              <input
                type="email"
                name="email"
                className="form-input"
                value={hotelProfile.email}
                onChange={(e) => handleInputChange(e, 'hotel')}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Website:</label>
              <input
                type="url"
                name="website"
                className="form-input"
                value={hotelProfile.website}
                onChange={(e) => handleInputChange(e, 'hotel')}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Description:</label>
              <textarea
                name="description"
                className="form-textarea"
                value={hotelProfile.description}
                onChange={(e) => handleInputChange(e, 'hotel')}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Logo URL:</label>
              <input
                type="text"
                name="logo_url"
                className="form-input"
                value={hotelProfile.logo_url}
                onChange={(e) => handleInputChange(e, 'hotel')}
              />
              {hotelProfile.logo_url && (
                <div className="logo-upload">
                  <img src={hotelProfile.logo_url} alt="Hotel Logo" className="logo-preview" />
                </div>
              )}
            </div>

            <div className="button-group">
              <button className="save-btn" onClick={handleSaveHotelProfile}>
                Save Hotel Profile
              </button>
            </div>
          </div>
        )}

        {activeTab === 'pricing' && (
          <div>
            <h2>Pricing Rules</h2>
            <div className="form-group">
              <label className="form-label">Base Rate ($):</label>
              <input
                type="number"
                step="0.01"
                name="base_rate"
                className="form-input"
                value={pricingRules.base_rate}
                onChange={(e) => handleInputChange(e, 'pricing')}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Weekend Multiplier:</label>
              <input
                type="number"
                step="0.01"
                name="weekend_multiplier"
                className="form-input"
                value={pricingRules.weekend_multiplier}
                onChange={(e) => handleInputChange(e, 'pricing')}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Holiday Multiplier:</label>
              <input
                type="number"
                step="0.01"
                name="holiday_multiplier"
                className="form-input"
                value={pricingRules.holiday_multiplier}
                onChange={(e) => handleInputChange(e, 'pricing')}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Advance Booking Discount (%):</label>
              <input
                type="number"
                step="0.01"
                name="advance_booking_discount"
                className="form-input"
                value={pricingRules.advance_booking_discount * 100}
                onChange={(e) => handleInputChange(
                  { ...e, target: { ...e.target, value: e.target.value / 100 } },
                  'pricing'
                )}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Cancellation Fee ($):</label>
              <input
                type="number"
                step="0.01"
                name="cancellation_fee"
                className="form-input"
                value={pricingRules.cancellation_fee}
                onChange={(e) => handleInputChange(e, 'pricing')}
              />
            </div>

            <div className="button-group">
              <button className="save-btn" onClick={handleSavePricingRules}>
                Save Pricing Rules
              </button>
            </div>
          </div>
        )}

        {activeTab === 'password' && (
          <div>
            <h2>Change Password</h2>
            <div className="password-change-form">
              <h3 className="password-change-title">Admin Password</h3>
              <div className="form-group">
                <label className="form-label">Current Password:</label>
                <input
                  type="password"
                  name="current_password"
                  className="form-input"
                  value={passwordForm.current_password}
                  onChange={(e) => handleInputChange(e, 'password')}
                />
              </div>

              <div className="form-group">
                <label className="form-label">New Password:</label>
                <input
                  type="password"
                  name="new_password"
                  className="form-input"
                  value={passwordForm.new_password}
                  onChange={(e) => handleInputChange(e, 'password')}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Confirm New Password:</label>
                <input
                  type="password"
                  name="confirm_password"
                  className="form-input"
                  value={passwordForm.confirm_password}
                  onChange={(e) => handleInputChange(e, 'password')}
                />
              </div>

              <div className="button-group">
                <button className="save-btn" onClick={handleChangePassword}>
                  Change Password
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Settings;