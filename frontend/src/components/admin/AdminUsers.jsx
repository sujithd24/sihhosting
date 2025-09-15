import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Avatar,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Block as BlockIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { DataGrid } from '@mui/x-data-grid';
import { usersAPI } from '../../services/api';
import Layout from '../shared/Layout';
import Sidebar from '../shared/Sidebar';
import ConfirmDialog from '../shared/ConfirmDialog';
import NotificationSnackbar from '../shared/NotificationSnackbar';
import { USER_STATUS, USER_ROLES } from '../../constants';

/**
 * Admin Users Management component
 * Allows admins to view, edit, block, and delete users
 */
const AdminUsers = () => {
  // State management
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [notification, setNotification] = useState({ open: false, message: '', type: 'info' });
  const [selectedIds, setSelectedIds] = useState([]);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [passwordStrategy, setPasswordStrategy] = useState('dob');
  const [specificPassword, setSpecificPassword] = useState('');
  const [requireChange, setRequireChange] = useState(true);

  // Load users data on component mount
  useEffect(() => {
    loadUsers();
  }, []);

  // Auto-apply filters when filter values change
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      loadUsers();
    }, 300); // Debounce for 300ms

    return () => clearTimeout(timeoutId);
  }, [searchTerm, roleFilter, statusFilter]);

  // Load users from API
  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await usersAPI.getUsers({
        search: searchTerm,
        role: roleFilter,
        status: statusFilter,
      });
      setUsers(response.data.users || []);
    } catch (error) {
      console.error('Error loading users:', error);
      showNotification('Failed to load users', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Show notification
  const showNotification = (message, type = 'info') => {
    setNotification({ open: true, message, type });
  };

  // Handle notification close
  const handleNotificationClose = () => {
    setNotification(prev => ({ ...prev, open: false }));
  };

  // Handle search
  const handleSearch = (event) => {
    setSearchTerm(event.target.value);
  };

  // Handle filter changes
  const handleRoleFilterChange = (event) => {
    setRoleFilter(event.target.value);
  };

  const handleStatusFilterChange = (event) => {
    setStatusFilter(event.target.value);
  };

  // Apply filters
  const applyFilters = () => {
    loadUsers();
  };

  // Clear filters
  const clearFilters = () => {
    setSearchTerm('');
    setRoleFilter('');
    setStatusFilter('');
    loadUsers();
  };

  // Handle edit user
  const handleEditUser = (user) => {
    setSelectedUser(user);
    setEditDialogOpen(true);
  };

  // Handle delete user
  const handleDeleteUser = (user) => {
    setSelectedUser(user);
    setConfirmAction('delete');
    setConfirmDialogOpen(true);
  };

  // Handle block user
  const handleBlockUser = (user) => {
    setSelectedUser(user);
    setConfirmAction('block');
    setConfirmDialogOpen(true);
  };

  // Handle add user
  const handleAddUser = () => {
    setSelectedUser(null);
    setEditDialogOpen(true);
  };

  // Bulk delete
  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    try {
      await usersAPI.deleteUsersBulk(selectedIds);
      showNotification('Selected users deleted', 'success');
      setSelectedIds([]);
      loadUsers();
    } catch (error) {
      console.error('Bulk delete error:', error);
      showNotification('Failed to delete selected users', 'error');
    }
  };

  // Open reset password dialog
  const openPasswordDialog = () => {
    if (selectedIds.length === 0) {
      showNotification('Select at least one user', 'warning');
      return;
    }
    setPasswordStrategy('dob');
    setSpecificPassword('');
    setPasswordDialogOpen(true);
  };

  const handleResetPasswords = async () => {
    try {
      if (passwordStrategy === 'specific' && !specificPassword) {
        showNotification('Enter a password or choose DOB strategy', 'warning');
        return;
      }
      await usersAPI.resetPasswords(selectedIds, passwordStrategy, passwordStrategy === 'specific' ? specificPassword : undefined, requireChange);
      showNotification('Passwords reset successfully', 'success');
      setPasswordDialogOpen(false);
    } catch (error) {
      console.error('Reset passwords error:', error);
      const msg = error.response?.data?.message || error.message || 'Failed to reset passwords';
      showNotification(msg, 'error');
    }
  };

  // Confirm action
  const handleConfirmAction = async () => {
    try {
      if (confirmAction === 'delete') {
        await usersAPI.deleteUser(selectedUser._id || selectedUser.id);
        showNotification('User deleted successfully', 'success');
      } else if (confirmAction === 'block') {
        await usersAPI.toggleUserStatus(selectedUser._id || selectedUser.id);
        showNotification('User status updated successfully', 'success');
      }
      
      setConfirmDialogOpen(false);
      setSelectedUser(null);
      setConfirmAction(null);
      loadUsers();
    } catch (error) {
      console.error('Error performing action:', error);
      showNotification('Failed to perform action', 'error');
    }
  };

  // Handle edit dialog close
  const handleEditDialogClose = () => {
    setEditDialogOpen(false);
    setSelectedUser(null);
  };

  // Handle edit dialog save
  const handleEditDialogSave = async (userData) => {
    try {
      if (selectedUser) {
        // Update existing user
        const userId = selectedUser._id || selectedUser.id;
        if (!userId) {
          showNotification('Invalid user ID', 'error');
          return;
        }
        
        await usersAPI.updateUser(userId, userData);
        showNotification('User updated successfully', 'success');
      } else {
        // Create new user
        await usersAPI.createUser(userData);
        showNotification('User created successfully', 'success');
      }
      
      setEditDialogOpen(false);
      setSelectedUser(null);
      loadUsers();
    } catch (error) {
      console.error('Error saving user:', error);
      
      // Extract specific error message from API response
      let errorMessage = selectedUser ? 'Failed to update user' : 'Failed to create user';
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      showNotification(errorMessage, 'error');
    }
  };

  // DataGrid columns
  const columns = [
    {
      field: 'avatar',
      headerName: 'Avatar',
      width: 80,
      renderCell: (params) => (
        <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
          {params.row.firstName?.charAt(0)}{params.row.lastName?.charAt(0)}
        </Avatar>
      ),
      sortable: false,
      filterable: false,
    },
    {
      field: 'name',
      headerName: 'Name',
      width: 200,
      valueGetter: (params) => `${params.row.firstName} ${params.row.lastName}`,
    },
    {
      field: 'email',
      headerName: 'Email',
      width: 250,
    },
    {
      field: 'role',
      headerName: 'Role',
      width: 120,
      renderCell: (params) => (
        <Chip
          label={params.value}
          color={
            params.value === USER_ROLES.ADMIN ? 'error' :
            params.value === USER_ROLES.ALUMNI ? 'primary' : 'secondary'
          }
          size="small"
        />
      ),
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 120,
      renderCell: (params) => (
        <Chip
          label={params.value}
          color={
            params.value === USER_STATUS.ACTIVE ? 'success' :
            params.value === USER_STATUS.BLOCKED ? 'error' : 'warning'
          }
          size="small"
        />
      ),
    },
    {
      field: 'company',
      headerName: 'Company',
      width: 150,
      valueGetter: (params) => params.row.company || '-',
    },
    {
      field: 'batch',
      headerName: 'Batch',
      width: 100,
      valueGetter: (params) => params.row.batch || '-',
    },
    {
      field: 'createdAt',
      headerName: 'Joined',
      width: 120,
      valueGetter: (params) => new Date(params.value).toLocaleDateString(),
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 150,
      renderCell: (params) => (
        <Box>
          <Tooltip title="Edit User">
            <IconButton
              size="small"
              onClick={() => handleEditUser(params.row)}
            >
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title={params.row.status === USER_STATUS.BLOCKED ? 'Unblock User' : 'Block User'}>
            <IconButton
              size="small"
              onClick={() => handleBlockUser(params.row)}
            >
              <BlockIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete User">
            <IconButton
              size="small"
              onClick={() => handleDeleteUser(params.row)}
              color="error"
            >
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        </Box>
      ),
      sortable: false,
      filterable: false,
    },
  ];

  return (
    <Box sx={{ display: 'flex', maxHeight: '100vh' }}>
      {/* Sidebar */}
      <Sidebar open={true} userRole="admin" />

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        <Box sx={{ maxWidth: 1200, mx: 'auto' }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
            Manage Users
          </Typography>
          <Box>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleAddUser}
              sx={{ mr: 1 }}
            >
              Add User
            </Button>
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={loadUsers}
            >
              Refresh
            </Button>
          </Box>
        </Box>

        {/* Filters */}
        <Card sx={{ mb: 3, borderRadius: 2 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Search Users"
                  value={searchTerm}
                  onChange={handleSearch}
                  InputProps={{
                    startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
                  }}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <FormControl fullWidth>
                  <InputLabel>Role</InputLabel>
                  <Select
                    value={roleFilter}
                    onChange={handleRoleFilterChange}
                    label="Role"
                  >
                    <MenuItem value="">All Roles</MenuItem>
                    <MenuItem value={USER_ROLES.ADMIN}>Admin</MenuItem>
                    <MenuItem value={USER_ROLES.ALUMNI}>Alumni</MenuItem>
                    <MenuItem value={USER_ROLES.STUDENT}>Student</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={3}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={statusFilter}
                    onChange={handleStatusFilterChange}
                    label="Status"
                  >
                    <MenuItem value="">All Status</MenuItem>
                    <MenuItem value={USER_STATUS.ACTIVE}>Active</MenuItem>
                    <MenuItem value={USER_STATUS.INACTIVE}>Inactive</MenuItem>
                    <MenuItem value={USER_STATUS.BLOCKED}>Blocked</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={2}>
                <Box display="flex" gap={1}>
                  <Button
                    variant="contained"
                    onClick={applyFilters}
                    startIcon={<FilterIcon />}
                    fullWidth
                  >
                    Filter
                  </Button>
                </Box>
              </Grid>
            </Grid>
            <Box mt={2}>
              <Button
                variant="text"
                onClick={clearFilters}
                size="small"
              >
                Clear Filters
              </Button>
            </Box>
          </CardContent>
        </Card>

        {/* Users Table */}
        <Card sx={{ borderRadius: 2 }}>
          <CardContent>
            <Box sx={{ height: 600, width: '100%' }}>
              <DataGrid
                rows={users}
                columns={columns}
                pageSize={10}
                rowsPerPageOptions={[10, 25, 50]}
                disableSelectionOnClick
                loading={loading}
                autoHeight
                getRowId={(row) => row._id}
                checkboxSelection
                // Support both MUI v5 and v6 selection APIs
                selectionModel={selectedIds}
                onSelectionModelChange={(ids) => setSelectedIds(Array.isArray(ids) ? ids : [])}
                rowSelectionModel={selectedIds}
                onRowSelectionModelChange={(ids) => setSelectedIds(Array.isArray(ids) ? ids : [])}
                density="comfortable"
                disableColumnMenu
                sx={{
                  '& .MuiDataGrid-virtualScroller': { overflowX: 'auto' }
                }}
              />
            </Box>
          </CardContent>
        </Card>

        {/* Edit User Dialog */}
        <EditUserDialog
          open={editDialogOpen}
          onClose={handleEditDialogClose}
          onSave={handleEditDialogSave}
          user={selectedUser}
        />

        {/* Confirm Dialog */}
        <ConfirmDialog
          open={confirmDialogOpen}
          onClose={() => setConfirmDialogOpen(false)}
          onConfirm={handleConfirmAction}
          title={confirmAction === 'delete' ? 'Delete User' : 'Block User'}
          message={
            confirmAction === 'delete'
              ? `Are you sure you want to delete ${selectedUser?.firstName} ${selectedUser?.lastName}? This action cannot be undone.`
              : `Are you sure you want to ${selectedUser?.status === USER_STATUS.BLOCKED ? 'unblock' : 'block'} ${selectedUser?.firstName} ${selectedUser?.lastName}?`
          }
          confirmText={confirmAction === 'delete' ? 'Delete' : selectedUser?.status === USER_STATUS.BLOCKED ? 'Unblock' : 'Block'}
          type={confirmAction === 'delete' ? 'error' : 'warning'}
        />

        {/* Bulk actions */}
        <Box mt={2} display="flex" gap={1} alignItems="center">
          <Typography variant="body2">Selected: {selectedIds.length}</Typography>
          <Button variant="outlined" color="error" onClick={handleBulkDelete} disabled={selectedIds.length === 0}>
            Delete Selected
          </Button>
          <Button variant="contained" onClick={openPasswordDialog} disabled={selectedIds.length === 0}>
            Reset Passwords
          </Button>
        </Box>

        {/* Password reset dialog */}
        <Dialog open={passwordDialogOpen} onClose={() => setPasswordDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Reset Passwords</DialogTitle>
          <DialogContent>
            <Box display="flex" gap={2} mt={1}>
              <FormControl fullWidth>
                <InputLabel>Strategy</InputLabel>
                <Select value={passwordStrategy} label="Strategy" onChange={(e) => setPasswordStrategy(e.target.value)}>
                  <MenuItem value="dob">Use DOB (DDMMYYYY)</MenuItem>
                  <MenuItem value="specific">Use Specific Password</MenuItem>
                </Select>
              </FormControl>
            </Box>
            {passwordStrategy === 'specific' && (
              <Box mt={2}>
                <TextField
                  fullWidth
                  type="text"
                  label="New Password"
                  value={specificPassword}
                  onChange={(e) => setSpecificPassword(e.target.value)}
                />
              </Box>
            )}
            <Box mt={2}>
              <FormControl fullWidth>
                <InputLabel shrink>Require password change at next login</InputLabel>
                <Select
                  value={requireChange ? 'yes' : 'no'}
                  label="Require password change at next login"
                  onChange={(e) => setRequireChange(e.target.value === 'yes')}
                >
                  <MenuItem value="yes">Yes</MenuItem>
                  <MenuItem value="no">No</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setPasswordDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleResetPasswords} variant="contained">Apply</Button>
          </DialogActions>
        </Dialog>

        {/* Notification Snackbar */}
        <NotificationSnackbar
          open={notification.open}
          onClose={handleNotificationClose}
          message={notification.message}
          type={notification.type}
        />
        </Box>
      </Box>
    </Box>
  );
};

/**
 * Edit User Dialog Component
 */
const EditUserDialog = ({ open, onClose, onSave, user }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    role: '',
    status: '',
    company: '',
    position: '',
    batch: '',
    phone: '',
  });

  // Update form data when user changes
  React.useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        password: '', // Don't show existing password
        role: user.role || '',
        status: user.status || '',
        company: user.company || '',
        position: user.position || '',
        batch: user.batch || '',
        phone: user.phone || '',
      });
    } else {
      // Reset form for new user
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        role: '',
        status: 'active',
        company: '',
        position: '',
        batch: '',
        phone: '',
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = () => {
    // Basic validation
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.role) {
      alert('Please fill in all required fields');
      return;
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      alert('Please enter a valid email address');
      return;
    }
    
    // Password validation for new users
    if (!user && (!formData.password || formData.password.length < 6)) {
      alert('Password must be at least 6 characters long');
      return;
    }
    
    onSave(formData);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{user ? 'Edit User' : 'Add New User'}</DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="First Name"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Last Name"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
            />
          </Grid>
          {!user && (
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Password"
                name="password"
                type="password"
                value={formData.password || ''}
                onChange={handleChange}
                required
              />
            </Grid>
          )}
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth>
              <InputLabel>Role</InputLabel>
              <Select
                name="role"
                value={formData.role}
                onChange={handleChange}
                label="Role"
              >
                <MenuItem value={USER_ROLES.ADMIN}>Admin</MenuItem>
                <MenuItem value={USER_ROLES.ALUMNI}>Alumni</MenuItem>
                <MenuItem value={USER_ROLES.STUDENT}>Student</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select
                name="status"
                value={formData.status}
                onChange={handleChange}
                label="Status"
              >
                <MenuItem value={USER_STATUS.ACTIVE}>Active</MenuItem>
                <MenuItem value={USER_STATUS.INACTIVE}>Inactive</MenuItem>
                <MenuItem value={USER_STATUS.BLOCKED}>Blocked</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Company"
              name="company"
              value={formData.company}
              onChange={handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Position"
              name="position"
              value={formData.position}
              onChange={handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Batch"
              name="batch"
              value={formData.batch}
              onChange={handleChange}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSave} variant="contained">Save</Button>
      </DialogActions>
    </Dialog>
  );
};

export default AdminUsers;
