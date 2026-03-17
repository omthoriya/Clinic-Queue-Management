import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Grid, Card, CardContent, Typography, Button, Chip,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, Select, FormControl, InputLabel,
  Alert, CircularProgress, Snackbar, IconButton,
  Divider, Tooltip,
} from '@mui/material';
import {
  People, MedicalServices, PersonAdd,
  ContentCopy, Check, Business,
  Close, AdminPanelSettings,
} from '@mui/icons-material';
import Layout from '../components/Layout';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const roleColors = {
  admin: 'secondary',
  doctor: 'primary',
  receptionist: 'info',
  patient: 'warning',
};

const navItems = [
  { label: 'My Clinic', path: '/admin' },
  { label: 'Users', path: '/admin/users' },
];

export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [clinic, setClinic] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' });
  const [creating, setCreating] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'doctor' });
  const [activeTab, setActiveTab] = useState('clinic');

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [clinicRes, usersRes] = await Promise.all([
        api.get('/admin/clinic'),
        api.get('/admin/users'),
      ]);
      setClinic(clinicRes.data);
      setUsers(usersRes.data);
    } catch (err) {
      setSnack({ open: true, message: 'Failed to load data', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(clinic?.clinicCode || clinic?.code || clinic?.clinic_code || user?.clinicCode || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCreateUser = async () => {
    if (!newUser.name || !newUser.email || !newUser.password) {
      setSnack({ open: true, message: 'All fields are required', severity: 'error' });
      return;
    }
    setCreating(true);
    try {
      await api.post('/admin/users', newUser);
      setSnack({ open: true, message: `${newUser.role} created successfully!`, severity: 'success' });
      setCreateOpen(false);
      setNewUser({ name: '', email: '', password: '', role: 'doctor' });
      fetchAll();
    } catch (err) {
      setSnack({ open: true, message: err.response?.data?.error || 'Failed to create user', severity: 'error' });
    } finally {
      setCreating(false);
    }
  };

  const roleCounts = users.reduce((acc, u) => {
    acc[u.role] = (acc[u.role] || 0) + 1;
    return acc;
  }, {});

  const statsCards = [
    { label: 'Total Users', value: users.length, icon: <People color="primary" /> },
    { label: 'Doctors', value: roleCounts.doctor || 0, icon: <MedicalServices color="primary" /> },
    { label: 'Receptionists', value: roleCounts.receptionist || 0, icon: <AdminPanelSettings color="primary" /> },
    { label: 'Patients', value: roleCounts.patient || 0, icon: <People color="primary" /> },
  ];

  if (loading) {
    return (
      <Layout navItems={navItems}>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
          <CircularProgress />
        </Box>
      </Layout>
    );
  }

  return (
    <Layout navItems={navItems}>
      <Box sx={{ maxWidth: 1100, mx: 'auto' }}>
        {/* Tab switcher */}
        <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
          <Button
            variant={activeTab === 'clinic' ? 'contained' : 'outlined'}
            onClick={() => setActiveTab('clinic')}
            startIcon={<Business />}
          >
            My Clinic
          </Button>
          <Button
            variant={activeTab === 'users' ? 'contained' : 'outlined'}
            onClick={() => setActiveTab('users')}
            startIcon={<People />}
          >
            Users
          </Button>
        </Box>

        {activeTab === 'clinic' && (
          <>
            {/* Clinic Info Card */}
            <Card elevation={1} sx={{ mb: 3 }}>
              <CardContent sx={{ p: 4 }}>
                <Typography variant="h5" fontWeight="bold" sx={{ mb: 3 }}>
                  My Clinic
                </Typography>
                <Typography variant="h6" fontWeight="bold" sx={{ mb: 1.5 }}>
                  {clinic?.name}
                </Typography>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                  <Typography variant="body2" color="text.secondary">
                    Clinic code:
                  </Typography>
                  <Chip
                    label={clinic?.clinicCode || clinic?.code || clinic?.clinic_code || user?.clinicCode}
                    size="small"
                    color="primary"
                    variant="outlined"
                  />
                  <Tooltip title={copied ? 'Copied!' : 'Copy code'}>
                    <IconButton size="small" onClick={handleCopyCode}>
                      {copied ? <Check fontSize="small" color="success" /> : <ContentCopy fontSize="small" />}
                    </IconButton>
                  </Tooltip>
                </Box>

                <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                  Share this code with patients, doctors, and receptionists so they can register and join your clinic.
                </Typography>

                <Divider sx={{ mb: 2 }} />

                <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Users</Typography>
                    <Typography variant="h6" fontWeight="bold">{users.length}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Appointments</Typography>
                    <Typography variant="h6" fontWeight="bold">{clinic?.appointmentsCount ?? '—'}</Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>

            {/* Stats Grid */}
            <Grid container spacing={2}>
              {statsCards.map((s) => (
                <Grid item xs={6} sm={3} key={s.label}>
                  <Card elevation={1}>
                    <CardContent sx={{ p: 3, textAlign: 'center' }}>
                      <Box sx={{ mb: 1 }}>{s.icon}</Box>
                      <Typography variant="h4" fontWeight="bold">
                        {s.value}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {s.label}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </>
        )}

        {activeTab === 'users' && (
          <>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h5" fontWeight="bold">
                Users
              </Typography>
              <Button
                variant="contained"
                startIcon={<PersonAdd />}
                onClick={() => setCreateOpen(true)}
              >
                Add User
              </Button>
            </Box>

            <TableContainer component={Paper} elevation={1}>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: '#fafafa' }}>
                    <TableCell><strong>Name</strong></TableCell>
                    <TableCell><strong>Email</strong></TableCell>
                    <TableCell><strong>Role</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {users.map((u) => (
                    <TableRow key={u.id} hover>
                      <TableCell>{u.name}</TableCell>
                      <TableCell>{u.email}</TableCell>
                      <TableCell>
                        <Chip
                          label={u.role}
                          size="small"
                          color={roleColors[u.role] || 'default'}
                          variant="outlined"
                          sx={{ textTransform: 'capitalize' }}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                  {users.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={3} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                        No users found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </>
        )}
      </Box>

      {/* Create User Dialog */}
      <Dialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" fontWeight="bold">Create New User</Typography>
          <IconButton onClick={() => setCreateOpen(false)} size="small">
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
            <TextField
              label="Full Name"
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
              fullWidth
              required
            />
            <TextField
              label="Email"
              type="email"
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              fullWidth
              required
            />
            <TextField
              label="Password"
              type="password"
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              fullWidth
              required
            />
            <FormControl fullWidth>
              <InputLabel>Role</InputLabel>
              <Select
                value={newUser.role}
                label="Role"
                onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
              >
                <MenuItem value="doctor">Doctor</MenuItem>
                <MenuItem value="receptionist">Receptionist</MenuItem>
                <MenuItem value="patient">Patient</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setCreateOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleCreateUser}
            disabled={creating}
          >
            {creating ? <CircularProgress size={20} color="inherit" /> : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snack.open}
        autoHideDuration={4000}
        onClose={() => setSnack({ ...snack, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snack.severity} onClose={() => setSnack({ ...snack, open: false })}>
          {snack.message}
        </Alert>
      </Snackbar>
    </Layout>
  );
}

