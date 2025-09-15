import React, { useEffect, useState } from 'react';
import { Box, Card, CardContent, Typography, Grid, Button, Chip, Dialog, DialogTitle, DialogContent, DialogActions, TextField, LinearProgress, List, ListItem, ListItemText, Divider, Alert } from '@mui/material';
import { scholarshipsAPI, fundingAPI } from '../../services/api';
import Sidebar from '../shared/Sidebar';
import NotificationSnackbar from '../shared/NotificationSnackbar';

const StudentScholarships = () => {
  const [scholarships, setScholarships] = useState([]);
  const [fundingRequests, setFundingRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [applyOpen, setApplyOpen] = useState(false);
  const [fundingOpen, setFundingOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [reason, setReason] = useState('');
  const [fundingAmount, setFundingAmount] = useState('');
  const [fundingReason, setFundingReason] = useState('');
  const [notification, setNotification] = useState({ open: false, message: '', type: 'info' });

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      setLoading(true);
      const [scholarshipsRes, fundingRes] = await Promise.all([
        scholarshipsAPI.getScholarships({ status: 'open' }),
        fundingAPI.getStudentHistory()
      ]);
      setScholarships(scholarshipsRes.data.scholarships || []);
      setFundingRequests(fundingRes.data.requests || []);
    } catch (e) {
      console.error('Load error:', e);
      showNotification('Failed to load data', 'error');
    } finally { setLoading(false); }
  };

  const showNotification = (message, type = 'info') => {
    setNotification({ open: true, message, type });
  };

  const handleNotificationClose = () => {
    setNotification(prev => ({ ...prev, open: false }));
  };

  const openApply = (sch) => { setSelected(sch); setReason(''); setApplyOpen(true); };
  const openFunding = () => { setFundingOpen(true); setFundingAmount(''); setFundingReason(''); };
  
  const submitApplication = async () => {
    try {
      await scholarshipsAPI.applyForScholarship(selected._id || selected.id, { reason });
      setApplyOpen(false);
      showNotification('Application submitted successfully', 'success');
      load();
    } catch (e) { 
      console.error('Apply error:', e);
      showNotification('Failed to submit application', 'error');
    }
  };

  const submitFundingRequest = async () => {
    try {
      const amount = parseFloat(fundingAmount);
      if (!amount || amount <= 0) {
        showNotification('Please enter a valid amount', 'error');
        return;
      }
      await fundingAPI.createRequest({ amountNeeded: amount, reason: fundingReason });
      setFundingOpen(false);
      showNotification('Funding request submitted successfully', 'success');
      load();
    } catch (e) {
      console.error('Funding request error:', e);
      showNotification('Failed to submit funding request', 'error');
    }
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar open={true} userRole="student" />
      <Box sx={{ flexGrow: 1, p: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" gutterBottom>Scholarships & Funding</Typography>
          <Button variant="contained" onClick={openFunding}>Request Funding</Button>
        </Box>
        
        {loading && <LinearProgress sx={{ mb: 2 }} />}

        {/* Available Scholarships */}
        <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>Available Scholarships</Typography>
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {scholarships.map(s => (
            <Grid item xs={12} md={6} lg={4} key={s._id || s.id}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>{s.title || 'Scholarship'}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{s.reason || s.description || ''}</Typography>
                  <Chip label={`Amount: ₹${(s.amount ?? 0).toLocaleString()}`} size="small" sx={{ mr: 1 }} />
                  <Chip label={`GPA: ${s.gpa ?? '-'}`} size="small" />
                  <Box sx={{ mt: 2 }}>
                    <Button variant="contained" onClick={() => openApply(s)}>Apply</Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
          {scholarships.length === 0 && (
            <Grid item xs={12}>
              <Alert severity="info">No scholarships available at the moment.</Alert>
            </Grid>
          )}
        </Grid>

        {/* My Funding Requests */}
        <Typography variant="h6" gutterBottom>My Funding Requests</Typography>
        <Card sx={{ mb: 3 }}>
          <CardContent>
            {fundingRequests.length > 0 ? (
              <List>
                {fundingRequests.map((req, index) => (
                  <React.Fragment key={req._id}>
                    <ListItem>
                      <ListItemText
                        primary={`₹${(req.amountNeeded || 0).toLocaleString()} - ${req.reason}`}
                        secondary={`Status: ${req.status} • Received: ₹${(req.fulfilledAmount || 0).toLocaleString()}`}
                      />
                      <Chip 
                        label={`${Math.round(((req.fulfilledAmount || 0) / (req.amountNeeded || 1)) * 100)}%`} 
                        color={req.status === 'funded' ? 'success' : 'primary'}
                        size="small"
                      />
                    </ListItem>
                    {index < fundingRequests.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            ) : (
              <Typography variant="body2" color="text.secondary">No funding requests yet.</Typography>
            )}
          </CardContent>
        </Card>

        {/* Scholarship Application Dialog */}
        <Dialog open={applyOpen} onClose={() => setApplyOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Apply for Scholarship</DialogTitle>
          <DialogContent>
            <TextField fullWidth label="Reason" multiline rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setApplyOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={submitApplication} disabled={!reason.trim()}>Submit</Button>
          </DialogActions>
        </Dialog>

        {/* Funding Request Dialog */}
        <Dialog open={fundingOpen} onClose={() => setFundingOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Request Funding</DialogTitle>
          <DialogContent>
            <TextField 
              fullWidth 
              label="Amount Needed (₹)" 
              type="number" 
              value={fundingAmount} 
              onChange={(e) => setFundingAmount(e.target.value)}
              sx={{ mb: 2 }}
            />
            <TextField 
              fullWidth 
              label="Reason" 
              multiline 
              rows={3} 
              value={fundingReason} 
              onChange={(e) => setFundingReason(e.target.value)} 
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setFundingOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={submitFundingRequest} disabled={!fundingAmount || !fundingReason.trim()}>Submit</Button>
          </DialogActions>
        </Dialog>

        <NotificationSnackbar
          open={notification.open}
          onClose={handleNotificationClose}
          message={notification.message}
          type={notification.type}
        />
      </Box>
    </Box>
  );
};

export default StudentScholarships;


