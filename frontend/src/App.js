import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Providers
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

// Protected Route Utilities
import ProtectedRoute from './components/Common/ProtectedRoute';

// Public Components
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import WelcomePage from './components/Common/WelcomePage';

// Layouts
import AdminDashboard from './components/Admin/AdminDashboard';
import StaffLayout from './components/Staff/layout/StaffLayout';

// Modules (Admin)
import Dashboard from './components/Admin/modules/Dashboard/Dashboard';
import CustomerManagement from './components/Admin/modules/CustomerManagement/CustomerManagement';
import StaffManagement from './components/Admin/modules/StaffManagement/StaffManagement';
import RoomManagement from './components/Admin/modules/RoomManagement/RoomManagement';
import BookingManagement from './components/Admin/modules/BookingManagement/BookingManagement';
import PaymentManagement from './components/Admin/modules/PaymentManagement/PaymentManagement';
import Reports from './components/Admin/modules/Reports/Reports';
import Settings from './components/Admin/modules/Settings/Settings';
import BranchList from './components/Admin/modules/BranchManagement/BranchList';
import DynamicPricing from './components/Admin/modules/DynamicPricing/DynamicPricing';
import StaffPerformance from './components/Admin/modules/StaffPerformance/StaffPerformance';
import FeedbackAnalysis from './components/Admin/modules/FeedbackAnalysis/FeedbackAnalysis';

// Modules (Staff)
import StaffDashboard from './components/Staff/modules/Dashboard/Dashboard';
import Attendance from './components/Staff/modules/Attendance/Attendance';
import ModulePlaceholder from './components/Staff/modules/ModulePlaceholder';
import StaffProfile from './components/Staff/modules/Dashboard/StaffProfile';
import StaffNotifications from './components/Staff/modules/Dashboard/StaffNotifications';
import StaffReports from './components/Staff/modules/Dashboard/StaffReports';
import StaffAttendanceOverview from './components/Staff/modules/Attendance/StaffAttendanceOverview';
import RevenueSummary from './components/Staff/modules/Dashboard/RevenueSummary';
import StaffTasks from './components/Staff/modules/Dashboard/Tasks';
import PropertyPerformance from './components/Staff/modules/Dashboard/PropertyPerformance';
import ShiftSchedule from './components/Staff/modules/Dashboard/ShiftSchedule';
import ShiftSwapManagement from './components/Staff/modules/Dashboard/ShiftSwapManagement';

// Role-Specific Modules
import GuestCheckIn from './components/Staff/modules/Reception/GuestCheckIn';
import BookingOverview from './components/Staff/modules/Reception/BookingOverview';
import GuestRequests from './components/Staff/modules/Reception/GuestRequests';
import RoomAvailability from './components/Staff/modules/Reception/RoomAvailability';
import CleaningStatus from './components/Staff/modules/Housekeeping/CleaningStatus';
import CleaningSchedule from './components/Staff/modules/Housekeeping/CleaningSchedule';
import MaintenanceTickets from './components/Staff/modules/Maintenance/MaintenanceTickets';
import AssetIssues from './components/Staff/modules/Maintenance/AssetIssues';
import LocalBookings from './components/Staff/modules/Concierge/LocalBookings';
import VIPHandling from './components/Staff/modules/Concierge/VIPHandling';
import KitchenOrderList from './components/Staff/modules/Chef/KitchenOrders';
import Inventory from './components/Staff/modules/Chef/Inventory';
import MenuManagement from './components/Staff/modules/Chef/MenuManagement';

import GuestQueue from './components/Staff/modules/Reception/GuestQueue';
import RoomAssignment from './components/Staff/modules/Reception/RoomAssignment';
import PaymentStatus from './components/Staff/modules/Reception/PaymentStatus';
import WalkInManagement from './components/Staff/modules/Reception/WalkInManagement';
import GuestDeliveries from './components/Staff/modules/Bellhop/GuestDeliveries';
import LuggageTasks from './components/Staff/modules/Bellhop/LuggageTasks';

// Modules (Customer)
import SearchRooms from './components/Customer/SearchRooms';
import MyBookings from './components/Customer/MyBookings';
import MyPayments from './components/Customer/MyPayments';
import Profile from './components/Customer/Profile';
import CustomerLayout from './components/Customer/layout/CustomerLayout';
import FeedbackForm from './components/Customer/modules/Feedback/FeedbackForm';

// Styles
import './components/Admin/design-system/global.css';
import './App.css';

function App() {
  return (
    <Router>
      <AuthProvider>
        <ToastProvider>
          <div className="App">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<WelcomePage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Admin Routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              >
                {/* Default dashboard route */}
                <Route index element={<Dashboard />} />
                {/* Admin Module Routes */}
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="customers" element={<CustomerManagement />} />
                <Route path="staff" element={<StaffManagement />} />
                <Route path="rooms" element={<RoomManagement />} />
                <Route path="bookings" element={<BookingManagement />} />
                <Route path="payments" element={<PaymentManagement />} />
                <Route path="reports" element={<Reports />} />
                <Route path="settings" element={<Settings />} />
                <Route path="branches" element={<BranchList />} />
                <Route path="pricing" element={<DynamicPricing />} />
                <Route path="staff-performance" element={<StaffPerformance />} />
                <Route path="feedback-analysis" element={<FeedbackAnalysis />} />
              </Route>

              {/* Customer Routes */}
              <Route
                path="/customer"
                element={
                  <ProtectedRoute allowedRoles={['customer']}>
                    <CustomerLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="search" replace />} />
                <Route path="search" element={<SearchRooms />} />
                <Route path="bookings" element={<MyBookings />} />
                <Route path="payments" element={<MyPayments />} />
                <Route path="feedback" element={<FeedbackForm />} />
                <Route path="profile" element={<Profile />} />
              </Route>

              {/* Staff Routes */}
              <Route
                path="/staff"
                element={
                  <ProtectedRoute allowedRoles={['Manager', 'Receptionist', 'Bellhop', 'Housekeeping', 'Concierge', 'Maintenance', 'Front Desk', 'Chef', 'admin']}>
                    <StaffLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<StaffDashboard />} />
                <Route path="attendance" element={<Attendance />} />
                <Route path="profile" element={<StaffProfile />} />
                <Route path="notifications" element={<StaffNotifications />} />
                <Route path="shift-schedule" element={<ShiftSchedule />} />
                <Route path="tasks" element={<StaffTasks />} />
                {/* Role Specific Role Modules */}
                <Route path="check-in" element={<GuestCheckIn />} />
                <Route path="booking-overview" element={<BookingOverview />} />
                <Route path="guest-requests" element={<GuestRequests />} />
                <Route path="room-availability" element={<RoomAvailability />} />
                <Route path="property-performance" element={<PropertyPerformance />} />
                <Route path="attendance-overview" element={<StaffAttendanceOverview />} />
                <Route path="revenue-summary" element={<RevenueSummary />} />
                <Route path="reports" element={<StaffReports />} />
                <Route path="shift-requests" element={<ShiftSwapManagement />} />
                <Route path="luggage-tasks" element={<LuggageTasks />} />
                <Route path="guest-deliveries" element={<GuestDeliveries />} />
                <Route path="cleaning-status" element={<CleaningStatus />} />
                <Route path="cleaning-schedule" element={<CleaningSchedule />} />
                <Route path="maintenance-report" element={<ModulePlaceholder name="Maintenance Report" />} />
                <Route path="local-bookings" element={<LocalBookings />} />
                <Route path="vip-handling" element={<VIPHandling />} />
                <Route path="tickets" element={<MaintenanceTickets />} />
                <Route path="asset-issues" element={<AssetIssues />} />
                <Route path="guest-queue" element={<GuestQueue />} />
                <Route path="room-assignment" element={<RoomAssignment />} />
                <Route path="payment-status" element={<PaymentStatus />} />
                <Route path="walk-ins" element={<WalkInManagement />} />
                <Route path="kitchen-orders" element={<KitchenOrderList />} />
                <Route path="inventory" element={<Inventory />} />
                <Route path="menu-management" element={<MenuManagement />} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </ToastProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;