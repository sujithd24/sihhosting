import React, { useEffect, useState } from 'react';
import { Box, Card, CardContent, Typography, Grid, Button, Chip, Dialog, DialogTitle, DialogContent, DialogActions, TextField, LinearProgress } from '@mui/material';
import { scholarshipsAPI } from '../../services/api';
import Sidebar from '../shared/Sidebar';

const StudentScholarships = () => {
  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(false);
  const [applyOpen, setApplyOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [reason, setReason] = useState('');

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      setLoading(true);
      const res = await scholarshipsAPI.getScholarships({ status: 'pending' });
      setScholarships(res.data.scholarships || []);
    } catch (e) {
      console.error('Load scholarships error:', e);
    } finally { setLoading(false); }
  };

  const openApply = (sch) => { setSelected(sch); setReason(''); setApplyOpen(true); };
  const submit = async () => {
    try {
      await scholarshipsAPI.applyForScholarship(selected._id || selected.id, { reason });
      setApplyOpen(false);
    } catch (e) { console.error('Apply error:', e); }
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar open={true} userRole="student" />
      <Box sx={{ flexGrow: 1, p: 3 }}>
        <Typography variant="h4" gutterBottom>Scholarships</Typography>
        {loading && <LinearProgress sx={{ mb: 2 }} />}
        <Grid container spacing={3}>
          {scholarships.map(s => (
            <Grid item xs={12} md={6} lg={4} key={s._id || s.id}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>{s.title || 'Scholarship'}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{s.reason || s.description || ''}</Typography>
                  <Chip label={`Amount: $${(s.amount ?? 0).toLocaleString()}`} size="small" sx={{ mr: 1 }} />
                  <Chip label={`GPA: ${s.gpa ?? '-'}`} size="small" />
                  <Box sx={{ mt: 2 }}>
                    <Button variant="contained" onClick={() => openApply(s)}>Apply</Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Dialog open={applyOpen} onClose={() => setApplyOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Apply for Scholarship</DialogTitle>
          <DialogContent>
            <TextField fullWidth label="Reason" multiline rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setApplyOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={submit} disabled={!reason.trim()}>Submit</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
};

export default StudentScholarships;


