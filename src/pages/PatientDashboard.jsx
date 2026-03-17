import { useState, useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import {
  Box, Card, CardContent, Typography, Chip, Button,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Alert, CircularProgress, Snackbar, IconButton,
  Grid, Select, MenuItem, FormControl, InputLabel, Paper, Divider
} from '@mui/material';
import {
  CalendarMonth, Close, MedicalServices,
  Assignment, Visibility,
} from '@mui/icons-material';
import Layout from '../components/Layout';
import api from '../api/axios';

const queueStatusConfig = {
  waiting: { color: 'warning', label: 'Waiting' },
  'in-progress': { color: 'info', label: 'In Progress' },
  'in_progress': { color: 'info', label: 'In Progress' },
  done: { color: 'success', label: 'Done' },
  skipped: { color: 'default', label: 'Skipped' },
};

const generateTimeSlots = () => {
  const slots = [];
  const addSlots = (startHour, endHour) => {
    for (let h = startHour; h < endHour; h++) {
      for (let m = 0; m < 60; m += 15) {
        const h1 = h;
        const m1 = m;
        const h2 = m === 45 ? h + 1 : h;
        const m2 = (m + 15) % 60;
        
        const format = (hour, min) => {
          return `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
        };
        slots.push(`${format(h1, m1)}-${format(h2, m2)}`);
      }
    }
  };
  addSlots(9, 13); 
  addSlots(14, 18); 
  return slots;
};

const timeSlots = generateTimeSlots();

export default function PatientDashboard() {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' });
  
  const [booking, setBooking] = useState(false);
  const [newAppt, setNewAppt] = useState({ appointmentDate: '', timeSlot: '' });
  
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedAppt, setSelectedAppt] = useState(null);
  const [apptDetail, setApptDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [aRes, pRes, rRes] = await Promise.all([
        api.get('/appointments/my'),
        api.get('/prescriptions/my'),
        api.get('/reports/my'),
      ]);
      setAppointments(aRes.data);
      setPrescriptions(pRes.data);
      setReports(rRes.data);
    } catch (err) {
      setSnack({ open: true, message: 'Failed to load data', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleBook = async () => {
    if (!newAppt.appointmentDate || !newAppt.timeSlot) {
      setSnack({ open: true, message: 'Please select date and time slot', severity: 'error' });
      return;
    }
    setBooking(true);
    try {
      await api.post('/appointments', newAppt);
      setSnack({ open: true, message: 'Appointment booked successfully!', severity: 'success' });
      setNewAppt({ appointmentDate: '', timeSlot: '' });
      fetchAll();
      navigate('/patient/appointments');
    } catch (err) {
      setSnack({ open: true, message: err.response?.data?.error || 'Booking failed', severity: 'error' });
    } finally {
      setBooking(false);
    }
  };

  const viewDetail = async (appt) => {
    setSelectedAppt(appt);
    setDetailOpen(true);
    setDetailLoading(true);
    try {
      const res = await api.get(`/appointments/${appt.id}`);
      setApptDetail(res.data);
    } catch {
      setApptDetail(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const navItems = [
    
    { label: 'Book Appointment', path: '/patient/book' },
    { label: 'My Appointments', path: '/patient/appointments' },
    { label: 'My Prescriptions', path: '/patient/prescriptions' },
    { label: 'My Reports', path: '/patient/reports' }
  ];

  const HomeView = () => (
    <Box sx={{ mt: 2 }}>
      <Typography variant="h5" fontWeight="bold" color="primary.main" sx={{ mb: 3 }}>
        Patient Dashboard
      </Typography>
      <Card elevation={0} sx={{ borderRadius: 2, border: '1px solid #e0e0e0', boxShadow: '0px 2px 8px rgba(0,0,0,0.05)' }}>
        <CardContent sx={{ p: { xs: 3, md: 5 } }}>
          <Typography variant="h6" fontWeight="bold" sx={{ color: '#2d3748', mb: 1 }}>
            Welcome
          </Typography>
          <Typography variant="body1" sx={{ color: '#4a5568', mb: 4 }}>
            Use the menu to book an appointment, view your appointments, prescriptions, or medical reports.
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <Button variant="contained" color="primary" onClick={() => navigate('/patient/book')} sx={{ py: 1, px: 3, borderRadius: 1.5 }}>
              Book Appointment
            </Button>
            <Button variant="contained" sx={{ bgcolor: '#e2e8f0', color: '#1a202c', '&:hover': { bgcolor: '#cbd5e1' }, boxShadow: 'none', py: 1, px: 3, borderRadius: 1.5 }} onClick={() => navigate('/patient/appointments')}>
              My Appointments
            </Button>
            <Button variant="contained" sx={{ bgcolor: '#e2e8f0', color: '#1a202c', '&:hover': { bgcolor: '#cbd5e1' }, boxShadow: 'none', py: 1, px: 3, borderRadius: 1.5 }} onClick={() => navigate('/patient/prescriptions')}>
              My Prescriptions
            </Button>
            <Button variant="contained" sx={{ bgcolor: '#e2e8f0', color: '#1a202c', '&:hover': { bgcolor: '#cbd5e1' }, boxShadow: 'none', py: 1, px: 3, borderRadius: 1.5 }} onClick={() => navigate('/patient/reports')}>
              My Reports
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );

  const BookView = () => (
    <Box sx={{ mt: 2 }}>
      <Typography variant="h5" fontWeight="bold" color="primary.main" sx={{ mb: 3 }}>
        Book an Appointment
      </Typography>
      <Card elevation={0} sx={{ maxWidth: 600, borderRadius: 2, border: '1px solid #e0e0e0', boxShadow: '0px 2px 8px rgba(0,0,0,0.05)' }}>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <TextField
              label="Appointment Date"
              type="date"
              value={newAppt.appointmentDate}
              onChange={(e) => setNewAppt({ ...newAppt, appointmentDate: e.target.value })}
              fullWidth
              required
              InputLabelProps={{ shrink: true }}
              inputProps={{ min: new Date().toISOString().split('T')[0] }}
            />
            <FormControl fullWidth>
              <InputLabel>Time Slot</InputLabel>
              <Select
                value={newAppt.timeSlot}
                label="Time Slot"
                onChange={(e) => setNewAppt({ ...newAppt, timeSlot: e.target.value })}
              >
                {timeSlots.map((t) => (
                  <MenuItem key={t} value={t}>{t}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <Button
              variant="contained"
              color="primary"
              onClick={handleBook}
              disabled={booking}
              sx={{ py: 1.5, mt: 1, borderRadius: 1.5 }}
            >
              {booking ? <CircularProgress size={24} color="inherit" /> : 'Confirm Booking'}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );

  const AppointmentsView = () => (
    <Box sx={{ mt: 2 }}>
      <Typography variant="h5" fontWeight="bold" color="primary.main" sx={{ mb: 3 }}>
        My Appointments
      </Typography>
      <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
        <Table>
          <TableHead>
            <TableRow sx={{ bgcolor: '#fafafa' }}>
              <TableCell><strong>Date</strong></TableCell>
              <TableCell><strong>Time Slot</strong></TableCell>
              <TableCell><strong>Queue Token</strong></TableCell>
              <TableCell><strong>Queue Status</strong></TableCell>
              <TableCell><strong>Actions</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {appointments.map((a) => {
              const qs = a.queueEntry?.status;
              const qsc = queueStatusConfig[qs] || null;
              return (
                <TableRow key={a.id} hover>
                  <TableCell>
                    {new Date(a.appointmentDate).toLocaleDateString()}
                  </TableCell>
                  <TableCell>{a.timeSlot}</TableCell>
                  <TableCell>
                    {a.queueEntry ? a.queueEntry.tokenNumber : '—'}
                  </TableCell>
                  <TableCell>
                    {qsc ? (
                      <Chip label={qsc.label} size="small" color={qsc.color} />
                    ) : '—'}
                  </TableCell>
                  <TableCell>
                    <Button
                      size="small"
                      variant="text"
                      startIcon={<Visibility fontSize="small" />}
                      onClick={() => viewDetail(a)}
                    >
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
            {appointments.length === 0 && (
               <TableRow>
                 <TableCell colSpan={5} align="center" sx={{ py: 8 }}>
                   <CalendarMonth sx={{ fontSize: 40, color: '#ccc', mb: 1 }} />
                   <Typography color="text.secondary">No appointments yet</Typography>
                 </TableCell>
               </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );

  const PrescriptionsView = () => (
    <Box sx={{ mt: 2 }}>
      <Typography variant="h5" fontWeight="bold" color="primary.main" sx={{ mb: 3 }}>
        My Prescriptions
      </Typography>
      {prescriptions.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 6, bgcolor: '#ffffff', border: '1px solid #e0e0e0', borderRadius: 2 }}>
          <MedicalServices sx={{ fontSize: 40, color: '#ccc', mb: 1 }} />
          <Typography color="text.secondary">No prescriptions yet</Typography>
        </Box>
      ) : (
        <Grid container spacing={2}>
          {prescriptions.map((p) => (
            <Grid item xs={12} sm={6} md={4} key={p.id}>
              <Card elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="subtitle2" fontWeight="bold">Prescription #{p.id}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(p.createdAt || p.date).toLocaleDateString()}
                    </Typography>
                  </Box>
                  {p.medicines?.map((m, i) => (
                    <Box key={i} sx={{ display: 'flex', gap: 1, mb: 0.5, flexWrap: 'wrap' }}>
                      <Chip label={m.name} size="small" color="primary" variant="outlined" />
                      {m.dosage && <Chip label={m.dosage} size="small" variant="outlined" />}
                      {m.duration && <Chip label={m.duration} size="small" variant="outlined" />}
                    </Box>
                  ))}
                  {p.notes && (
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      Notes: {p.notes}
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );

  const ReportsView = () => (
    <Box sx={{ mt: 2 }}>
      <Typography variant="h5" fontWeight="bold" color="primary.main" sx={{ mb: 3 }}>
        My Reports
      </Typography>
      {reports.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 6, bgcolor: '#ffffff', border: '1px solid #e0e0e0', borderRadius: 2 }}>
          <Assignment sx={{ fontSize: 40, color: '#ccc', mb: 1 }} />
          <Typography color="text.secondary">No reports yet</Typography>
        </Box>
      ) : (
        <Grid container spacing={2}>
          {reports.map((r) => (
            <Grid item xs={12} sm={6} md={4} key={r.id}>
              <Card elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="subtitle2" fontWeight="bold">Report #{r.id}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(r.createdAt || r.date).toLocaleDateString()}
                    </Typography>
                  </Box>
                  {r.diagnosis && (
                    <Box sx={{ mb: 1 }}>
                      <Typography variant="caption" fontWeight="bold" color="primary">Diagnosis</Typography>
                      <Typography variant="body2">{r.diagnosis}</Typography>
                    </Box>
                  )}
                  {r.tests && (
                    <Box sx={{ mb: 1 }}>
                      <Typography variant="caption" fontWeight="bold" color="secondary">Tests</Typography>
                      <Typography variant="body2">{r.tests}</Typography>
                    </Box>
                  )}
                  {r.remarks && (
                    <Box>
                      <Typography variant="caption" fontWeight="bold" color="text.secondary">Remarks</Typography>
                      <Typography variant="body2">{r.remarks}</Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );

  return (
    <Layout navItems={navItems}>
      <Box sx={{ maxWidth: 1100, mx: 'auto', px: 2, pb: 6 }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Routes>
            <Route path="/" element={<HomeView />} />
            <Route path="/book" element={<BookView />} />
            <Route path="/appointments" element={<AppointmentsView />} />
            <Route path="/prescriptions" element={<PrescriptionsView />} />
            <Route path="/reports" element={<ReportsView />} />
          </Routes>
        )}
      </Box>

      {/* Appointment Detail Dialog */}
      <Dialog open={detailOpen} onClose={() => setDetailOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">Appointment Details</Typography>
          <IconButton onClick={() => setDetailOpen(false)} size="small"><Close /></IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {detailLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}><CircularProgress /></Box>
          ) : apptDetail ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Box>
                  <Typography variant="caption" color="text.secondary">Date</Typography>
                  <Typography variant="body2" fontWeight="bold">
                    {new Date(apptDetail.appointmentDate).toLocaleDateString()}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">Time</Typography>
                  <Typography variant="body2" fontWeight="bold">{apptDetail.timeSlot}</Typography>
                </Box>
                {apptDetail.queueEntry && (
                  <Box>
                    <Typography variant="caption" color="text.secondary">Queue Token</Typography>
                    <Typography variant="body2" fontWeight="bold">#{apptDetail.queueEntry.tokenNumber}</Typography>
                  </Box>
                )}
              </Box>
              {apptDetail.prescription && (
                <>
                  <Divider />
                  <Box>
                    <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 1, color: 'primary.main' }}>
                      Prescription
                    </Typography>
                    {apptDetail.prescription.medicines?.map((m, i) => (
                      <Box key={i} sx={{ display: 'flex', gap: 1, mb: 0.5, flexWrap: 'wrap' }}>
                        <Chip label={m.name} size="small" color="primary" variant="outlined" />
                        {m.dosage && <Chip label={`Dosage: ${m.dosage}`} size="small" variant="outlined" />}
                        {m.duration && <Chip label={`${m.duration}`} size="small" variant="outlined" />}
                      </Box>
                    ))}
                    {apptDetail.prescription.notes && (
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        Notes: {apptDetail.prescription.notes}
                      </Typography>
                    )}
                  </Box>
                </>
              )}
              {apptDetail.report && (
                <>
                  <Divider />
                  <Box>
                    <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 1, color: 'success.main' }}>
                      Report
                    </Typography>
                    {apptDetail.report.diagnosis && (
                      <Box sx={{ mb: 0.5 }}>
                        <Typography variant="caption" fontWeight="bold">Diagnosis: </Typography>
                        <Typography variant="caption">{apptDetail.report.diagnosis}</Typography>
                      </Box>
                    )}
                    {apptDetail.report.tests && (
                      <Box sx={{ mb: 0.5 }}>
                        <Typography variant="caption" fontWeight="bold">Tests: </Typography>
                        <Typography variant="caption">{apptDetail.report.tests}</Typography>
                      </Box>
                    )}
                    {apptDetail.report.remarks && (
                      <Box>
                        <Typography variant="caption" fontWeight="bold">Remarks: </Typography>
                        <Typography variant="caption">{apptDetail.report.remarks}</Typography>
                      </Box>
                    )}
                  </Box>
                </>
              )}
             </Box>
          ) : (
            <Typography color="text.secondary" sx={{ py: 2 }}>Could not load appointment details.</Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDetailOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snack.open} autoHideDuration={4000} onClose={() => setSnack({ ...snack, open: false })} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity={snack.severity} onClose={() => setSnack({ ...snack, open: false })}>{snack.message}</Alert>
      </Snackbar>
    </Layout>
  );
}
