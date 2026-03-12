import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    FaHotel, FaCalendarCheck, FaUserShield, FaConciergeBell,
    FaSignInAlt, FaUserPlus
} from 'react-icons/fa';
import './WelcomePage.css';
import Chatbot from './Chatbot';

import welcomeImage from '../../assets/welcome.png';

const WelcomePage = () => {
    const navigate = useNavigate();
    const { isAuthenticated, isAdmin, isCustomer, isStaff } = useAuth();

    useEffect(() => {
        if (isAuthenticated) {
            if (isAdmin) navigate('/admin');
            else if (isCustomer) navigate('/customer');
            else if (isStaff) navigate('/staff');
        }
    }, [isAuthenticated, isAdmin, isCustomer, isStaff, navigate]);

    return (
        <div className="welcome-page">
            <nav className="welcome-nav">
                <div className="nav-logo">
                    <FaHotel className="logo-icon" />
                    <span>RD Serenity Hotel</span>
                </div>
                <div className="nav-links">
                    <button onClick={() => navigate('/login')} className="nav-btn-text">Sign In</button>
                    <button onClick={() => navigate('/register')} className="nav-btn-primary">Get Started</button>
                </div>
            </nav>

            <header className="hero-section">
                <div className="hero-content">
                    <h5 className="hero-subtitle">Elevating Luxury Hospitality</h5>
                    <h1 className="hero-title">Experience the Art of <span className="text-gradient">Pure Serenity</span></h1>
                    <p className="hero-description">
                        Discover the perfect blend of modern comfort and timeless elegance.
                        Our comprehensive management system ensures every stay is a masterpiece of hospitality.
                    </p>
                    <div className="hero-actions">
                        <button onClick={() => navigate('/login')} className="hero-btn-primary">
                            Member Login <FaSignInAlt className="btn-icon" />
                        </button>
                        <button onClick={() => navigate('/register')} className="hero-btn-secondary">
                            Join Now <FaUserPlus className="btn-icon" />
                        </button>
                    </div>
                </div>
                <div className="hero-visual">
                    <div className="visual-card main-card" style={{ backgroundImage: `url(${welcomeImage})` }}>
                        <div className="card-overlay"></div>
                    </div>


                    <div className="visual-card floating-card booking-card">
                        <FaCalendarCheck className="card-icon" />
                        <span>Seamless Booking</span>
                    </div>
                </div>
            </header>

            <section className="features-grid">
                <div className="feature-item">
                    <div className="feature-icon-wrapper">
                        <FaUserShield />
                    </div>
                    <h3>Secure Management</h3>
                    <p>Enterprise-grade security for your data and personal information.</p>
                </div>
                <div className="feature-item">
                    <div className="feature-icon-wrapper">
                        <FaConciergeBell />
                    </div>
                    <h3>Smart Service</h3>
                    <p>Anticipating your needs with our intelligent room-service and concierge integration.</p>
                </div>
                <div className="feature-item">
                    <div className="feature-icon-wrapper">
                        <FaHotel />
                    </div>
                    <h3>Luxury Rooms</h3>
                    <p>Expertly curated accommodations designed for ultimate relaxation.</p>
                </div>
            </section>

            <footer className="welcome-footer">
                <p>&copy; 2026 RD Serenity Hotel. All rights reserved.</p>
            </footer>

            <Chatbot />
        </div>
    );
};

export default WelcomePage;