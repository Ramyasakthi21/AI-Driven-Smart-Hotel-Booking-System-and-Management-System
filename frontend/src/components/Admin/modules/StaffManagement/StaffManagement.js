import React, { useState, useEffect } from 'react';
import api from '../../../../services/api'; // Use configured API
import { useAuth } from '../../../../context/AuthContext';
import { useToast } from '../../../../context/ToastContext';
import DeleteConfirmationModal from '../../../Common/DeleteConfirmationModal';
import Pagination from '../../../Common/Pagination';
import './StaffManagement.css';

const StaffManagement = () => {
  const { user, isSuperAdmin } = useAuth();
  const { success, error: toastError } = useToast();
  const [staffList, setStaffList] = useState([]);
  const [filteredStaff, setFilteredStaff] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // State for form handling
  const [currentStaff, setCurrentStaff] = useState(null);

  // Filters
  const [filterRole, setFilterRole] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterBranch, setFilterBranch] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Delete Modal State
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [staffToDelete, setStaffToDelete] = useState(null);

  // Available staff roles (fetched from backend)
  const [staffRoles, setStaffRoles] = useState([]);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  // Fetch staff data and roles from API
  useEffect(() => {
    fetchRolesAndStaff();
  }, []);

  // Apply filters whenever staff list or filters change
  useEffect(() => {
    let result = staffList;
    if (filterRole) result = result.filter(staff => staff.role_name === filterRole);
    if (filterStatus) result = result.filter(staff => staff.is_active.toString() === filterStatus);
    if (filterBranch) {
      if (filterBranch === 'main') {
        const mainBranchId = branches.find(b => b.name.toLowerCase().includes('main'))?.id;
        result = result.filter(staff =>
          !staff.branch_id ||
          String(staff.branch_id) === String(mainBranchId) ||
          String(staff.branch_id) === "1"
        );
      } else {
        result = result.filter(staff => String(staff.branch_id) === String(filterBranch));
      }
    }
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(staff =>
        (staff.full_name || '').toLowerCase().includes(term) ||
        (staff.email || '').toLowerCase().includes(term) ||
        (staff.role_name || '').toLowerCase().includes(term)
      );
    }
    // Sort by ID Ascending
    result.sort((a, b) => a.id - b.id);

    setFilteredStaff(result);
  }, [staffList, filterRole, filterStatus, filterBranch, branches, searchTerm]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filterRole, filterStatus, filterBranch, searchTerm]);

  // Pagination logic
  const totalPages = Math.ceil(filteredStaff.length / ITEMS_PER_PAGE);
  const indexOfLastItem = currentPage * ITEMS_PER_PAGE;
  const indexOfFirstItem = indexOfLastItem - ITEMS_PER_PAGE;
  const currentStaffPage = filteredStaff.slice(indexOfFirstItem, indexOfLastItem);

  const fetchRolesAndStaff = async () => {
    try {
      setLoading(true);
      const promises = [
        api.get('/admin/staff/roles'),
        api.get('/admin/staff/')
      ];

      if (isSuperAdmin) {
        promises.push(api.get('/admin/branches'));
      }

      const results = await Promise.all(promises);
      const rolesRes = results[0];
      const staffRes = results[1];

      setStaffRoles(rolesRes.data.roles || []);
      setStaffList(staffRes.data.staff || []);

      if (isSuperAdmin && results[2]) {
        setBranches(results[2].data || []);
      }

      setLoading(false);
    } catch (err) {
      console.error("Error fetching data:", err);
      toastError('Failed to fetch staff data');
      setLoading(false);
    }
  };

  // --- Auto-Generation Logic --- //
  const generateNextId = () => {
    if (staffList.length === 0) return 1;
    const maxId = Math.max(...staffList.map(s => s.id));
    return maxId + 1;
  };

  const generateCredential = (name, id) => {
    if (!name) return '';
    const firstName = name.split(' ')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
    // Sanitize ID or use placeholder if ID is temporary
    const idStr = id ? id.toString().padStart(3, '0') : 'XXX';
    return `${firstName}@${idStr}`;
  };

  const handleOpenModal = (staff = null) => {
    if (staff) {
      // Edit Mode
      setCurrentStaff({
        ...staff,
        name: staff.full_name, // Map full_name to name for form consistency if needed, or switch form to use full_name
        role: staff.role_name // Pre-select role name
      });
    } else {
      // Add Mode
      // We don't have a real ID yet, so we use a placeholder for display
      setCurrentStaff({
        id: null,
        name: '', // This will map to full_name
        email: '',
        phone: '',
        role: '', // Role Name selected by user
        role_id: null, // Role ID to send to backend
        branch_id: user.branch_id || '', // Default to current user's branch
        is_active: true,
        password: '',
        isNew: true
      });
    }
    setShowModal(true);
  };

  const handleNameChange = (e) => {
    const newName = e.target.value;
    setCurrentStaff(prev => ({ ...prev, name: newName, full_name: newName }));
  };

  const handleRoleChange = (e) => {
    const selectedRoleName = e.target.value;
    const selectedRole = staffRoles.find(r => r.name === selectedRoleName);
    setCurrentStaff(prev => ({
      ...prev,
      role: selectedRoleName,
      role_id: selectedRole ? selectedRole.id : null
    }));
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setCurrentStaff(null);
  };

  const handleSaveStaff = async () => {
    try {
      const payload = {
        full_name: currentStaff.name || currentStaff.full_name,
        email: currentStaff.email,
        phone: currentStaff.phone,
        is_active: currentStaff.is_active,
        role_id: currentStaff.role_id,
        role: currentStaff.role,
        branch_id: currentStaff.branch_id
      };

      if (currentStaff.isNew) {
        // Validation
        if (!currentStaff.role_id) {
          // Try to find role_id if missing
          const roleObj = staffRoles.find(r => r.name === currentStaff.role);
          if (roleObj) payload.role_id = roleObj.id;
          else {
            toastError("Please select a valid role");
            return;
          }
        } else {
          payload.role_id = currentStaff.role_id;
        }

        payload.password = currentStaff.password;

        const response = await api.post('/admin/staff/', payload);
        setStaffList([...staffList, response.data.staff]);
        success(`Staff created! Password: ${response.data.staff.initial_password}`);
      } else {
        // Update
        const response = await api.put(`/admin/staff/${currentStaff.id}`, payload);
        setStaffList(staffList.map(s => s.id === currentStaff.id ? response.data.staff : s));
        success('Staff member updated successfully!');
      }

      setTimeout(() => {
        handleCloseModal();
      }, 500);
    } catch (err) {
      console.error(err);
      toastError(err.response?.data?.error || 'Failed to save staff member');
    }
  };

  const initiateDelete = (staff) => {
    setStaffToDelete(staff);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!staffToDelete) return;
    try {
      await api.delete(`/admin/staff/${staffToDelete.id}`);
      setStaffList(staffList.filter(s => s.id !== staffToDelete.id));
      success('Staff member deleted successfully!');
      setShowDeleteModal(false);
      setStaffToDelete(null);
    } catch (err) {
      toastError(err.response?.data?.error || 'Failed to delete staff');
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      const response = await api.put(`/admin/staff/${id}/status`, { is_active: !currentStatus });
      setStaffList(staffList.map(s => s.id === id ? response.data.staff : s));
      success(`Staff member ${!currentStatus ? 'activated' : 'deactivated'} successfully!`);
    } catch (err) {
      toastError(err.response?.data?.error || 'Failed to update status');
    }
  };

  if (loading) {
    return <div className="loading">Loading staff members...</div>;
  }

  return (
    <div className="staff-management-container">
      <div className="staff-management-card">
        <div className="staff-header-section">
          <div className="staff-header-text">
            <h1 className="staff-title">Staff Management</h1>
            <p className="staff-subtitle">Manage your global team and branch assignments</p>
          </div>
          <button className="add-staff-btn" onClick={() => handleOpenModal()}>
            + Add Staff Member
          </button>
        </div>

        <div className="staff-filters">
          <div className="filter-group">
            <label className="filter-label">Role</label>
            <select className="filter-select" value={filterRole} onChange={(e) => setFilterRole(e.target.value)}>
              <option value="">All Roles</option>
              {staffRoles.map(role => <option key={role.id} value={role.name}>{role.name}</option>)}
            </select>
          </div>
          <div className="filter-group">
            <label className="filter-label">Status</label>
            <select className="filter-select" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <option value="">All Statuses</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
          {isSuperAdmin && (
            <div className="filter-group">
              <label className="filter-label">Branch</label>
              <select className="filter-select" value={filterBranch} onChange={(e) => setFilterBranch(e.target.value)}>
                <option value="">All Branches</option>
                <option value="main">Main Hotel</option>
                {branches
                  .filter(b => !b.name.toLowerCase().includes('main'))
                  .map(branch => (
                    <option key={branch.id} value={branch.id}>{branch.name}</option>
                  ))
                }
              </select>
            </div>
          )}
          <div className="filter-group search-group">
            <label className="filter-label">Search</label>
            <input type="text" className="search-input" placeholder="Name or email..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Password</th>
              <th>Phone</th>
              <th>Role</th>
              {isSuperAdmin && <th>Branch</th>}
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentStaffPage.map((staff) => (
              <tr key={staff.id}>
                <td>#{staff.staff_number || staff.id}</td>
                <td><strong>{staff.full_name || staff.name}</strong></td>
                <td>{staff.email}</td>
                <td>
                  <code style={{ background: '#fef3c7', color: '#92400e', padding: '2px 6px', borderRadius: '4px', fontSize: '13px' }}>
                    {staff.full_name ? staff.full_name.split(' ')[0].toLowerCase().replace(/[^a-z0-9]/g, '') : 'staff'}@{String(staff.staff_number || staff.id).padStart(2, '0')}
                  </code>
                </td>
                <td>{staff.phone}</td>
                <td>{staff.role_name || staff.role}</td>
                {isSuperAdmin && (
                  <td>
                    {branches.find(b => b.id === staff.branch_id)?.name || 'Main Hotel'}
                  </td>
                )}
                <td>
                  <span className={staff.is_active ? 'status-active' : 'status-inactive'}>
                    {staff.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="staff-actions">
                  <button className="action-btn edit-btn" onClick={() => handleOpenModal(staff)}>Edit</button>
                  <button className={`action-btn ${staff.is_active ? 'deactivate-btn' : 'activate-btn'}`} onClick={() => handleToggleStatus(staff.id, staff.is_active)}>
                    {staff.is_active ? 'Deactivate' : 'Activate'}
                  </button>
                  <button className="action-btn delete-btn" onClick={() => initiateDelete(staff)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </div>

      {/* Neat Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content luxury-modal">
            <div className="modal-header">
              <h2 className="modal-title">
                {currentStaff?.isNew ? 'New Staff Registration' : 'Edit Staff Profile'}
              </h2>
              <button className="close-btn" onClick={handleCloseModal}>×</button>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); handleSaveStaff(); }}>
              <div className="form-row">
                <div className="form-group half-width">
                  <label className="form-label">Staff ID (Auto):</label>
                  <input type="text" className="form-input read-only" value={currentStaff?.staff_number || 'New'} readOnly />
                </div>
                <div className="form-group half-width">
                  <label className="form-label">Role:</label>
                  <select className="form-select" value={currentStaff?.role || ''} onChange={handleRoleChange} required>
                    <option value="">Select Role</option>
                    {staffRoles.map(role => <option key={role.id} value={role.name}>{role.name}</option>)}
                  </select>
                </div>
              </div>

              {isSuperAdmin && (
                <div className="form-group">
                  <label className="form-label">Assign Branch:</label>
                  <select
                    className="form-select"
                    value={currentStaff?.branch_id || ''}
                    onChange={(e) => setCurrentStaff({ ...currentStaff, branch_id: e.target.value })}
                  >
                    <option value="">Select Branch</option>
                    {branches.map(branch => (
                      <option key={branch.id} value={branch.id}>{branch.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Full Name:</label>
                <input
                  type="text"
                  className="form-input"
                  value={currentStaff?.name || ''}
                  onChange={handleNameChange}
                  placeholder="e.g. James Bond"
                  required
                />
              </div>

              {currentStaff?.isNew && (
                <div className="form-group">
                  <label className="form-label">Auto-Generated Password:</label>
                  <input
                    type="text"
                    className="form-input read-only highlight-password"
                    value="Auto-generated upon save"
                    readOnly
                    title="Password will be generated by the system"
                  />
                  <small className="form-hint">Format: firstname@id (e.g., james@01)</small>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Email Address:</label>
                <input type="email" className="form-input" value={currentStaff?.email || ''} onChange={(e) => setCurrentStaff({ ...currentStaff, email: e.target.value })} required />
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number:</label>
                <input type="tel" className="form-input" value={currentStaff?.phone || ''} onChange={(e) => setCurrentStaff({ ...currentStaff, phone: e.target.value })} />
              </div>

              <div className="form-group">
                <label className="channel-checkbox-label">
                  <span className="checkbox-text">Active Account</span>
                  <input type="checkbox" checked={currentStaff?.is_active ?? true} onChange={(e) => setCurrentStaff({ ...currentStaff, is_active: e.target.checked })} />
                </label>
              </div>

              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={handleCloseModal}>Cancel</button>
                <button type="submit" className="save-btn">
                  {currentStaff?.isNew ? 'Create Staff Member' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <DeleteConfirmationModal isOpen={showDeleteModal} onClose={() => setShowDeleteModal(false)} onConfirm={confirmDelete} itemName={staffToDelete?.full_name || staffToDelete?.name} />
    </div>
  );
};

export default StaffManagement;