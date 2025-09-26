import React, { useEffect, useState } from 'react';
import { Box, Card, CardContent, Typography, Button, LinearProgress, Grid, List, ListItem, ListItemText, TextField } from '@mui/material';
import Sidebar from '../shared/Sidebar';
import NotificationSnackbar from '../shared/NotificationSnackbar';
import { useAuth } from '../../contexts/AuthContext';
import { fundingAPI, testWebhookAPI } from '../../services/api';

const StudentFunding = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [contributions, setContributions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState({ open: false, message: '', type: 'info' });
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { 
    load(); 
    checkForSuccessfulPayment();
  }, []);

  const checkForSuccessfulPayment = async () => {
    // Check if we're returning from a successful payment
    const urlParams = new URLSearchParams(window.location.search);
    const funding = urlParams.get('funding');
    const sessionId = urlParams.get('session_id');
    
    if (funding === 'success' && sessionId) {
      try {
        console.log('Processing successful payment for session:', sessionId);
        const result = await testWebhookAPI.processSession(sessionId);
        if (result.data.success) {
          showNotification('Payment processed successfully! Your funding request has been updated.', 'success');
          // Reload the funding data to show updated progress
          await load();
        }
      } catch (error) {
        console.error('Error processing payment:', error);
        showNotification('Payment was successful but there was an error updating the progress. Please refresh the page.', 'warning');
      }
      
      // Clean up URL parameters
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (funding === 'cancel') {
      showNotification('Payment was cancelled.', 'info');
      // Clean up URL parameters
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  };

  const showNotification = (message, type = 'info') => setNotification({ open: true, message, type });
  const handleNotificationClose = () => setNotification(prev => ({ ...prev, open: false }));

  const load = async () => {
    try {
      setLoading(true);
      const res = await fundingAPI.getStudentHistory(user?.id);
      setRequests(res.data.requests || []);
      setContributions(res.data.contributions || []);
    } catch (e) {
      console.error('Load funding history error:', e);
      setRequests([]); setContributions([]);
    } finally {
      setLoading(false);
    }
  };

  const submit = async () => {
    try {
      const amt = Number(amount);
      if (!amt || amt <= 0 || !reason.trim()) { showNotification('Enter valid amount and reason', 'warning'); return; }
      setSubmitting(true);
      await fundingAPI.createRequest({ amountNeeded: amt, reason: reason.trim() });
      showNotification('Funding request created', 'success');
      setAmount(''); setReason('');
      await load();
    } catch (e) {
      console.error('Create request error:', e);
      showNotification('Failed to create request', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar open={true} userRole="student" />
      <Box sx={{ flexGrow: 1, p: 3 }}>
        <Typography variant="h4" gutterBottom>My Funding</Typography>
        {loading && <LinearProgress sx={{ mb: 2 }} />}

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Create Request</Typography>
                <TextField fullWidth label="Amount Needed (INR)" type="number" value={amount} onChange={(e)=>setAmount(e.target.value)} sx={{ mb: 2 }} disabled={submitting} />
                <TextField fullWidth multiline minRows={3} label="Reason / Purpose" value={reason} onChange={(e)=>setReason(e.target.value)} sx={{ mb: 2 }} disabled={submitting} />
                <Button variant="contained" onClick={submit} disabled={submitting}>Submit</Button>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>My Requests</Typography>
                <List>
                  {(requests || []).map(req => (
                    <ListItem key={req._id} divider>
                      <ListItemText
                        primary={req.reason}
                        secondary={`₹${(req.fulfilledAmount||0).toLocaleString()} of ₹${(req.amountNeeded||0).toLocaleString()} • ${req.status}`}
                      />
                    </ListItem>
                  ))}
                  {requests.length === 0 && (
                    <Typography variant="body2" color="text.secondary">No requests yet.</Typography>
                  )}
                </List>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Contributions Received</Typography>
                <List>
                  {(contributions || []).map(c => (
                    <ListItem key={c._id} divider>
                      <ListItemText
                        primary={`₹${(c.amount||0).toLocaleString()} from ${c.alumni?.firstName || ''} ${c.alumni?.lastName || ''}`}
                        secondary={new Date(c.createdAt).toLocaleString()}
                      />
                    </ListItem>
                  ))}
                  {contributions.length === 0 && (
                    <Typography variant="body2" color="text.secondary">No contributions yet.</Typography>
                  )}
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <NotificationSnackbar open={notification.open} onClose={handleNotificationClose} message={notification.message} type={notification.type} />
      </Box>
    </Box>
  );
};

export default StudentFunding;
