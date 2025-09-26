import React, { useEffect, useState } from 'react';
import { Box, Card, CardContent, Typography, Grid, TextField, Button, List, ListItem, ListItemText, Chip, LinearProgress, InputAdornment } from '@mui/material';
import Sidebar from '../shared/Sidebar';
import NotificationSnackbar from '../shared/NotificationSnackbar';
import { fundingAPI, testWebhookAPI } from '../../services/api';

const AlumniFunding = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState({ open: false, message: '', type: 'info' });
  const [search, setSearch] = useState('');
  const [minNeeded, setMinNeeded] = useState('');
  const [amountMap, setAmountMap] = useState({});
  const [processingId, setProcessingId] = useState(null);

  const showNotification = (message, type = 'info') => setNotification({ open: true, message, type });
  const handleNotificationClose = () => setNotification(prev => ({ ...prev, open: false }));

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
          showNotification('Payment processed successfully! Thank you for your contribution.', 'success');
          // Reload the funding requests to show updated progress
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

  const load = async () => {
    try {
      setLoading(true);
      const res = await fundingAPI.listRequests({ status: 'open' });
      setRequests(res.data.requests || []);
    } catch (e) {
      console.error('Load funding requests error:', e);
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  const filtered = (requests || []).filter(r => {
    if (search && !(r.reason || '').toLowerCase().includes(search.toLowerCase())) return false;
    if (minNeeded) {
      const remaining = (r.amountNeeded || 0) - (r.fulfilledAmount || 0);
      if (remaining < Number(minNeeded)) return false;
    }
    return true;
  });

  const contribute = async (requestId) => {
    try {
      const amount = Number(amountMap[requestId]);
      if (!amount || amount <= 0) { showNotification('Enter a valid amount', 'warning'); return; }
      setProcessingId(requestId);
      const session = await fundingAPI.createCheckoutSession(requestId, amount);
      if (session.data?.url) {
        window.location.href = session.data.url;
        return;
      }
      throw new Error('Stripe checkout unavailable');
    } catch (e) {
      console.error('Contribution error:', e);
      showNotification('Payment failed to initialize. Please try again.', 'error');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar open={true} userRole="alumni" />
      <Box sx={{ flexGrow: 1, p: 3 }}>
        <Typography variant="h4" gutterBottom>Funding</Typography>
        {loading && <LinearProgress sx={{ mb: 2 }} />}

        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid item xs={12} md={6}>
            <TextField fullWidth placeholder="Search by purpose" value={search} onChange={(e)=>setSearch(e.target.value)} />
          </Grid>
          <Grid item xs={12} md={3}>
            <TextField fullWidth type="number" placeholder="Min remaining (₹)" value={minNeeded} onChange={(e)=>setMinNeeded(e.target.value)} />
          </Grid>
          <Grid item xs={12} md={3}>
            <Button variant="outlined" onClick={load}>Refresh</Button>
          </Grid>
        </Grid>

        <Card>
          <CardContent>
            <List>
              {filtered.map((r) => {
                const remaining = Math.max(0, (r.amountNeeded || 0) - (r.fulfilledAmount || 0));
                const pct = Math.min(100, Math.round(((r.fulfilledAmount||0) / Math.max(1, (r.amountNeeded||1))) * 100));
                return (
                  <ListItem key={r._id} divider alignItems="flex-start"
                    secondaryAction={
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <TextField
                          size="small"
                          type="number"
                          placeholder="Amount"
                          value={amountMap[r._id] || ''}
                          onChange={(e)=>setAmountMap(prev=>({ ...prev, [r._id]: e.target.value }))}
                          InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }}
                          sx={{ width: 140 }}
                        />
                        <Button variant="contained" disabled={processingId===r._id || r.status!=='open'} onClick={()=>contribute(r._id)}>
                          {processingId===r._id ? 'Processing...' : 'Contribute'}
                        </Button>
                      </Box>
                    }
                  >
                    <ListItemText
                      primary={`${r.student?.firstName || ''} ${r.student?.lastName || ''} • ${r.reason}`}
                      secondary={
                        <Box>
                          <Typography variant="body2" color="text.secondary">Needed: ₹{(r.amountNeeded||0).toLocaleString()} • Received: ₹{(r.fulfilledAmount||0).toLocaleString()} • Remaining: ₹{remaining.toLocaleString()}</Typography>
                          <Box sx={{ mt: 1, bgcolor: 'action.hover', borderRadius: 1, overflow: 'hidden', height: 8 }}>
                            <Box sx={{ width: `${pct}%`, height: '100%', bgcolor: 'primary.main' }} />
                          </Box>
                        </Box>
                      }
                    />
                  </ListItem>
                );
              })}
              {filtered.length === 0 && (
                <Typography variant="body2" color="text.secondary">No matching requests.</Typography>
              )}
            </List>
          </CardContent>
        </Card>

        <NotificationSnackbar open={notification.open} onClose={handleNotificationClose} message={notification.message} type={notification.type} />
      </Box>
    </Box>
  );
};

export default AlumniFunding;
