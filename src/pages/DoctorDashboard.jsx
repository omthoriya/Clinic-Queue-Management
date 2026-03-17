import { useState, useEffect } from 'react';
import {
  Box, Card, CardContent, Typography, Chip, Button,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Alert, CircularProgress, Snackbar, IconButton,
  Grid, Paper
} from '@mui/material';
import {
  MedicalServices, Add, Close, LocalHospital,
  Assignment,
} from '@mui/icons-material';
import Layout from '../components/Layout';
import api from '../api/axios';

const statusConfig = {
  waiting: { color: 'warning', label: 'Waiting' },
  'in-progress': { color: 'info', label: 'In Progress' },
  'in_progress': { color: 'info', label: 'In Progress' },
  done: { color: 'success', label: 'Done' },
  skipped: { color: 'default', label: 'Skipped' },
};

export default function DoctorDashboard() {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' });
  const [prescOpen, setPrescOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [selectedApptId, setSelectedApptId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [presc, setPresc] = useState({ medicines: [{ name: '', dosage: '', duration: '' }], notes: '' });
  const [report, setReport] = useState({ diagnosis: '', tests: '', remarks: '' });

  useEffect(() => {
    fetchQueue();
  }, []);

  const fetchQueue = async () => {
    setLoading(true);
    try {
      const res = await api.get('/doctor/queue');
      setQueue(res.data);
    } catch {
      setSnack({ open: true, message: 'Failed to load queue', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const openPresc = (apptId) => {
    setSelectedApptId(apptId);
    setPresc({ medicines: [{ name: '', dosage: '', duration: '' }], notes: '' });
    setPrescOpen(true);
  };

  const openReport = (apptId) => {
    setSelectedApptId(apptId);
    setReport({ diagnosis: '', tests: '', remarks: '' });
    setReportOpen(true);
  };

  const addMedicine = () => {
    setPresc({ ...presc, medicines: [...presc.medicines, { name: '', dosage: '', duration: '' }] });
  };

  const updateMedicine = (idx, field, val) => {
    const updated = presc.medicines.map((m, i) => i === idx ? { ...m, [field]: val } : m);
    setPresc({ ...presc, medicines: updated });
  };

  const removeMedicine = (idx) => {
    setPresc({ ...presc, medicines: presc.medicines.filter((_, i) => i !== idx) });
  };

  const submitPresc = async () => {
    setSaving(true);
    try {
      await api.post(`/prescriptions/${selectedApptId}`, {
        medicines: presc.medicines.filter((m) => m.name),
        notes: presc.notes,
      });
      setSnack({ open: true, message: 'Prescription saved!', severity: 'success' });
      setPrescOpen(false);
    } catch (err) {
      setSnack({ open: true, message: err.response?.data?.error || 'Failed to save prescription', severity: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const submitReport = async () => {
    setSaving(true);
    try {
      await api.post(`/reports/${selectedApptId}`, report);
      setSnack({ open: true, message: 'Report saved!', severity: 'success' });
      setReportOpen(false);
    } catch (err) {
      setSnack({ open: true, message: err.response?.data?.error || 'Failed to save report', severity: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const counts = queue.reduce((acc, q) => { acc[q.status] = (acc[q.status] || 0) + 1; return acc; }, {});

  return (
    <Layout navItems={[{ label: "Today's Queue", path: '/doctor' }]}>
      <Box sx={{ maxWidth: 1100, mx: 'auto' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box>
            <Typography variant="h5" fontWeight="bold">Today's Queue</Typography>
            <Typography variant="body2" color="text.secondary">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </Typography>
          </Box>
          <Button variant="outlined" onClick={fetchQueue}>Refresh</Button>
        </Box>

        {/* Stats row */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          {[
            { label: 'Total', value: queue.length },
            { label: 'Waiting', value: counts.waiting || 0 },
            { label: 'In Progress', value: counts['in-progress'] || 0 },
            { label: 'Done', value: counts.done || 0 },
          ].map((s) => (
            <Grid item xs={6} sm={3} key={s.label}>
              <Card elevation={1}>
                <CardContent sx={{ textAlign: 'center', py: 2 }}>
                  <Typography variant="h4" fontWeight="bold">{s.value}</Typography>
                  <Typography variant="body2" color="text.secondary">{s.label}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <TableContainer component={Paper} elevation={1}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
              <CircularProgress />
            </Box>
          ) : (
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: '#fafafa' }}>
                  <TableCell><strong>Token</strong></TableCell>
                  <TableCell><strong>Patient</strong></TableCell>
                  <TableCell><strong>Time Slot</strong></TableCell>
                  <TableCell><strong>Status</strong></TableCell>
                  <TableCell><strong>Actions</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {queue.map((q) => {
                  const sc = statusConfig[q.status] || statusConfig.waiting;
                  const patientName = q.patient?.name || q.patientName || '—';
                  const timeSlot = q.timeSlot || q.appointment?.timeSlot || '—';
                  return (
                    <TableRow key={q.id || q.appointmentId} hover>
                      <TableCell>{q.tokenNumber}</TableCell>
                      <TableCell>{patientName}</TableCell>
                      <TableCell>{timeSlot}</TableCell>
                      <TableCell>
                        <Chip label={sc.label} size="small" color={sc.color} />
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Button
                            size="small"
                            variant="text"
                            startIcon={<MedicalServices fontSize="small" />}
                            onClick={() => openPresc(q.appointmentId || q.id)}
                          >
                            Prescription
                          </Button>
                          <Button
                            size="small"
                            variant="text"
                            startIcon={<Assignment fontSize="small" />}
                            onClick={() => openReport(q.appointmentId || q.id)}
                          >
                            Report
                          </Button>
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {queue.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 8 }}>
                      <LocalHospital sx={{ fontSize: 40, color: '#ccc', mb: 1 }} />
                      <Typography color="text.secondary">No patients in queue today</Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </TableContainer>
      </Box>

      {/* Prescription Dialog */}
      <Dialog open={prescOpen} onClose={() => setPrescOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">Add Prescription</Typography>
          <IconButton onClick={() => setPrescOpen(false)} size="small"><Close /></IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Typography variant="subtitle2" sx={{ mb: 2 }}>Medicines</Typography>
          {presc.medicines.map((m, i) => (
            <Box key={i} sx={{ display: 'flex', gap: 1, mb: 2, alignItems: 'flex-start' }}>
              <TextField label="Medicine" value={m.name} onChange={(e) => updateMedicine(i, 'name', e.target.value)} size="small" fullWidth />
              <TextField label="Dosage" value={m.dosage} onChange={(e) => updateMedicine(i, 'dosage', e.target.value)} size="small" />
              <TextField label="Duration" value={m.duration} onChange={(e) => updateMedicine(i, 'duration', e.target.value)} size="small" />
              {presc.medicines.length > 1 && (
                <IconButton size="small" onClick={() => removeMedicine(i)}><Close fontSize="small" /></IconButton>
              )}
            </Box>
          ))}
          <Button startIcon={<Add />} onClick={addMedicine} size="small" sx={{ mb: 2 }}>
            Add Medicine
          </Button>
          <TextField
            label="Notes"
            multiline
            rows={3}
            fullWidth
            value={presc.notes}
            onChange={(e) => setPresc({ ...presc, notes: e.target.value })}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setPrescOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={submitPresc} disabled={saving}>
            {saving ? <CircularProgress size={20} color="inherit" /> : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Report Dialog */}
      <Dialog open={reportOpen} onClose={() => setReportOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">Add Report</Typography>
          <IconButton onClick={() => setReportOpen(false)} size="small"><Close /></IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField label="Diagnosis" multiline rows={2} fullWidth value={report.diagnosis} onChange={(e) => setReport({ ...report, diagnosis: e.target.value })} />
            <TextField label="Tests" multiline rows={2} fullWidth value={report.tests} onChange={(e) => setReport({ ...report, tests: e.target.value })} />
            <TextField label="Remarks" multiline rows={2} fullWidth value={report.remarks} onChange={(e) => setReport({ ...report, remarks: e.target.value })} />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setReportOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={submitReport} disabled={saving}>
            {saving ? <CircularProgress size={20} color="inherit" /> : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snack.open} autoHideDuration={4000} onClose={() => setSnack({ ...snack, open: false })} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity={snack.severity} onClose={() => setSnack({ ...snack, open: false })}>{snack.message}</Alert>
      </Snackbar>
    </Layout>
  );
}

