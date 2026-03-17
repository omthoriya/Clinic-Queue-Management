import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Card, CardContent, Typography, Chip, Button,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TextField, Alert, CircularProgress, Snackbar,
  Paper
} from '@mui/material';
import Layout from '../components/Layout';
import api from '../api/axios';

const statusConfig = {
  waiting: { color: 'warning', label: 'Waiting', bgColor: '#fef3c7', textColor: '#92400e' },
  'in-progress': { color: 'info', label: 'In Progress', bgColor: '#dbeafe', textColor: '#1e40af' },
  'in_progress': { color: 'info', label: 'In Progress', bgColor: '#dbeafe', textColor: '#1e40af' },
  done: { color: 'success', label: 'done', bgColor: '#d1fae5', textColor: '#065f46' },
  skipped: { color: 'default', label: 'skipped', bgColor: '#f1f5f9', textColor: '#475569' },
};

export default function ReceptionistDashboard() {
  const navigate = useNavigate();
  const [queue, setQueue] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(null);
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    fetchQueue();
  }, [date]);

  const fetchQueue = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/queue?date=${date}`);
      setQueue(res.data);
    } catch {
      setSnack({ open: true, message: 'Failed to load queue', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (queueId, newStatus) => {
    setUpdating(queueId);
    try {
      await api.patch(`/queue/${queueId}`, { status: newStatus });
      setSnack({ open: true, message: `Status updated to ${newStatus}`, severity: 'success' });
      fetchQueue();
    } catch (err) {
      setSnack({ open: true, message: err.response?.data?.error || 'Update failed', severity: 'error' });
    } finally {
      setUpdating(null);
    }
  };

  const getNextActions = (status) => {
    if (status === 'waiting') return [
      { label: 'In progress', newStatus: 'in-progress', variant: 'contained', sx: { bgcolor: '#115e59', color: 'white', '&:hover': { bgcolor: '#0f4c48' }, borderRadius: 2, textTransform: 'none', px: 2, mr: 1, minWidth: '95px', boxShadow: 'none' } },
      { label: 'Skip', newStatus: 'skipped', variant: 'contained', sx: { bgcolor: '#e2e8f0', color: '#334155', '&:hover': { bgcolor: '#cbd5e1' }, borderRadius: 2, textTransform: 'none', px: 2, minWidth: '70px', boxShadow: 'none' } },
    ];
    if (status === 'in-progress' || status === 'in_progress') return [
      { label: 'Done', newStatus: 'done', variant: 'contained', sx: { bgcolor: '#0f766e', color: 'white', '&:hover': { bgcolor: '#115e59' }, borderRadius: 2, textTransform: 'none', px: 2, minWidth: '95px', boxShadow: 'none' } },
    ];
    return [];
  };

  return (
    <Layout navItems={[{ label: 'Queue (manage)', path: '/receptionist' }]}>
      <Box sx={{ maxWidth: 1100, mx: 'auto', p: 3, pt: 1 }}>
        <Typography variant="h5" fontWeight="bold" sx={{ color: '#115e59', mb: 3 }}>
          Queue (manage)
        </Typography>

        <Card elevation={0} sx={{ border: '1px solid #e2e8f0', borderRadius: 2, mb: 3, boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 1.5, color: '#334155' }}>
              Date
            </Typography>
            <TextField
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              size="medium"
              sx={{ width: 220, '& .MuiOutlinedInput-root': { borderRadius: 1.5 } }}
            />
          </CardContent>
        </Card>

        <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e2e8f0', p: 1, borderRadius: 2, boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
              <CircularProgress />
            </Box>
          ) : (
            <Table>
              <TableHead>
                <TableRow sx={{ '& th': { borderBottom: '1px solid #e2e8f0', color: '#475569', fontWeight: 600 } }}>
                  <TableCell>Token</TableCell>
                  <TableCell>Patient</TableCell>
                  <TableCell>Phone</TableCell>
                  <TableCell>Time slot</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {queue.map((q) => {
                  const sc = statusConfig[q.status] || statusConfig.waiting;
                  const actions = getNextActions(q.status);
                  const patientName = q.appointment?.patient?.name || q.patient?.name || q.patientName || '—';
                  const timeSlot = q.appointment?.timeSlot || q.timeSlot || '—';
                  const phone = q.appointment?.patient?.phone || q.patient?.phone || '—';
                  
                  return (
                    <TableRow key={q.id} sx={{ '& td': { borderBottom: '1px solid #f1f5f9' }, '&:last-child td': { borderBottom: 0 } }}>
                      <TableCell sx={{ color: '#1e293b' }}>{q.tokenNumber}</TableCell>
                      <TableCell sx={{ color: '#1e293b' }}>{patientName}</TableCell>
                      <TableCell sx={{ color: '#1e293b' }}>{phone}</TableCell>
                      <TableCell sx={{ color: '#1e293b' }}>{timeSlot}</TableCell>
                      <TableCell>
                        <Chip
                          label={sc.label}
                          size="small"
                          sx={{ 
                            bgcolor: sc.bgColor, 
                            color: sc.textColor, 
                            fontWeight: 600, 
                            borderRadius: '6px', 
                            height: '26px',
                            px: 1
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          {actions.map((a) => (
                            <Button
                              key={a.newStatus}
                              size="small"
                              variant={a.variant}
                              sx={{
                                ...a.sx,
                                opacity: updating === q.id ? 0.7 : 1,
                              }}
                              disabled={updating === q.id}
                              onClick={() => updateStatus(q.id, a.newStatus)}
                            >
                              {updating === q.id && a.newStatus !== 'skipped' ? <CircularProgress size={16} sx={{ mr: 1, color: 'inherit' }} /> : null}
                              {a.label}
                            </Button>
                          ))}
                          {actions.length === 0 && (
                            <Typography variant="body2" color="text.secondary">—</Typography>
                          )}
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {queue.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                      <Typography color="text.secondary">No queue entries for this date</Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </TableContainer>
      </Box>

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
