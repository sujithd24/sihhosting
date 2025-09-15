import React, { useEffect, useState } from 'react';
import { Box, Card, CardContent, Typography, Button, List, ListItem, ListItemText, ListItemAvatar, Avatar, Chip, LinearProgress, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import Sidebar from '../shared/Sidebar';
import { usersAPI, chatAPI } from '../../services/api';
import NotificationSnackbar from '../shared/NotificationSnackbar';
import MeetingRoom from '../shared/MeetingRoom';

const JITSI_DOMAIN = 'meet.jit.si';

const AlumniConnect = () => {
  const [loading, setLoading] = useState(false);
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [meetingUser, setMeetingUser] = useState(null);
  const [connections, setConnections] = useState([]);

  const load = async () => {
    try {
      setLoading(true);
      const res = await usersAPI.getConnectionRequests();
      console.log('Connection requests:', res.data);
      setReceived(res.data.pendingReceived || []);
      setSent(res.data.pendingSent || []);
      try {
        const con = await usersAPI.getConnections();
        setConnections(con.data.connections || []);
      } catch (e2) { setConnections([]); }
    } catch (e) {
      console.error('Load connection requests error:', e);
      setReceived([]); setSent([]);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const [snackbar, setSnackbar] = useState({ open: false, message: '', type: 'info' });

  const approve = async (requesterId) => {
    try {
      await usersAPI.acceptConnection(requesterId);
      try { await chatAPI.createChat(requesterId); } catch {}
      setSnackbar({ open: true, message: 'Connection approved. Chat is ready.', type: 'success' });
      await load();
    } catch (e) { console.error(e); setSnackbar({ open: true, message: 'Approve failed', type: 'error' }); }
  };
  const reject = async (requesterId) => { try { await usersAPI.rejectConnection(requesterId); await load(); } catch (e) { console.error(e); } };

  const startMeeting = (withUser) => {
    setMeetingUser(withUser);
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar open={true} userRole="alumni" />
      <Box sx={{ flexGrow: 1, p: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h4">Connection Requests</Typography>
          <Button variant="outlined" onClick={load}>Refresh</Button>
        </Box>
        {loading && <LinearProgress sx={{ mb: 2 }} />}

        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>Received</Typography>
            <List>
              {received.map((r) => (
                <ListItem key={r._id} divider>
                  <ListItemAvatar>
                    <Avatar>{(r.requester?.firstName || 'S').charAt(0)}</Avatar>
                  </ListItemAvatar>
                  <ListItemText primary={`${r.requester?.firstName || ''} ${r.requester?.lastName || ''}`} secondary={`${r.requester?.email} • ${r.requester?.batch || '-'}`} />
                  <Button size="small" variant="contained" sx={{ mr: 1 }} onClick={() => approve(r.requester?._id)}>Approve</Button>
                  <Button size="small" color="error" variant="outlined" onClick={() => reject(r.requester?._id)}>Reject</Button>
                  <Chip label={r.status} size="small" sx={{ ml: 1 }} />
                  <Button size="small" sx={{ ml: 1 }} onClick={() => startMeeting(r.requester)}>Start Meeting</Button>
                </ListItem>
              ))}
              {received.length === 0 && (
                <Typography variant="body2" color="text.secondary">No received requests.</Typography>
              )}
            </List>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Sent</Typography>
            <List>
              {sent.map((r) => (
                <ListItem key={r._id} divider>
                  <ListItemAvatar>
                    <Avatar>{(r.target?.firstName || 'U').charAt(0)}</Avatar>
                  </ListItemAvatar>
                  <ListItemText primary={`${r.target?.firstName || ''} ${r.target?.lastName || ''}`} secondary={`${r.target?.email} • ${r.target?.batch || '-'}`} />
                  <Chip label={r.status} size="small" />
                </ListItem>
              ))}
              {sent.length === 0 && (
                <Typography variant="body2" color="text.secondary">No sent requests.</Typography>
              )}
            </List>
          </CardContent>
        </Card>

        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>Connected</Typography>
            <List>
              {connections.map((c) => {
                const other = c.user1?._id === (received[0]?.target?._id) ? c.user2 : c.user2; // fallback simple display
                const u1 = c.user1 || {}; const u2 = c.user2 || {};
                const otherUser = u1?.email?.includes('@') ? u1 : u2;
                return (
                  <ListItem key={c._id} divider>
                    <ListItemAvatar>
                      <Avatar>{(otherUser?.firstName || 'U').charAt(0)}</Avatar>
                    </ListItemAvatar>
                    <ListItemText primary={`${otherUser?.firstName || ''} ${otherUser?.lastName || ''}`} secondary={otherUser?.email} />
                    <Button size="small" sx={{ mr: 1 }} onClick={() => startMeeting(otherUser)}>Start Meeting</Button>
                    <Button size="small" variant="outlined" sx={{ mr: 1 }} onClick={async () => { try { await chatAPI.createChat(otherUser._id || otherUser.id); setSnackbar({ open: true, message: 'Chat is ready. Open Messages to talk.', type: 'info' }); } catch (e) { setSnackbar({ open: true, message: 'Could not prepare chat', type: 'error' }); } }}>Message</Button>
                    <Button size="small" color="error" onClick={async () => { try { await usersAPI.removeConnection(otherUser._id || otherUser.id); setSnackbar({ open: true, message: 'Connection removed', type: 'success' }); await load(); } catch (e) { setSnackbar({ open: true, message: 'Failed to remove', type: 'error' }); } }}>Remove</Button>
                  </ListItem>
                );
              })}
              {connections.length === 0 && (
                <Typography variant="body2" color="text.secondary">No connections yet.</Typography>
              )}
            </List>
          </CardContent>
        </Card>
      </Box>
      <NotificationSnackbar open={snackbar.open} onClose={() => setSnackbar(s => ({ ...s, open: false }))} message={snackbar.message} type={snackbar.type} />
      <Dialog open={!!meetingUser} onClose={() => setMeetingUser(null)} maxWidth="lg" fullWidth>
        <DialogTitle>Meeting with {meetingUser?.firstName}</DialogTitle>
        <DialogContent>
          {meetingUser && (
            <MeetingRoom
              roomName={`SIH-${(meetingUser.email||'user').replace(/[^a-zA-Z0-9]/g,'')}`}
              displayName={`Alumni`}
              onEnd={() => setMeetingUser(null)}
            />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMeetingUser(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AlumniConnect;


