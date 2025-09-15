import React, { useEffect, useState } from 'react';
import { Box, Card, CardContent, Typography, Grid, Button, Chip, LinearProgress } from '@mui/material';
import RealTimeChat from '../shared/RealTimeChat';
import { podsAPI } from '../../services/api';
import Sidebar from '../shared/Sidebar';

const StudentPods = () => {
  const [pods, setPods] = useState([]);
  const [myPods, setMyPods] = useState([]);
  const [loading, setLoading] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatTarget, setChatTarget] = useState(null);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      setLoading(true);
      const res = await podsAPI.getPods({ status: 'active' });
      setPods(res.data.pods || []);
      try { const mine = await podsAPI.getUserPods(); setMyPods(mine.data.pods || []); } catch {}
    } catch (e) { console.error('Load pods error:', e); } finally { setLoading(false); }
  };

  const join = async (id) => { try { await podsAPI.joinPod(id); load(); } catch (e) { console.error('Join pod error:', e);} };
  const leave = async (id) => { try { await podsAPI.leavePod(id); load(); } catch (e) { console.error('Leave pod error:', e);} };

  const openGroupChat = async (pod) => {
    try {
      const res = await podsAPI.getPodChat(pod._id || pod.id);
      // For group chats, reuse RealTimeChat by passing a pseudo user representing the pod
      setChatTarget({
        _id: res.data.chat._id,
        firstName: pod.name,
        lastName: '(Pod)',
        role: 'pod_group',
        isGroup: true
      });
      setChatOpen(true);
    } catch (e) {
      console.error('Open pod chat error:', e);
    }
  };

  const myIds = new Set(myPods.map(p => p._id || p.id));

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar open={true} userRole="student" />
      <Box sx={{ flexGrow: 1, p: 3 }}>
        <Typography variant="h4" gutterBottom>Pods</Typography>
        {loading && <LinearProgress sx={{ mb: 2 }} />}

        <Typography variant="h6" sx={{ mb: 1 }}>My Pods</Typography>
        <Grid container spacing={3} sx={{ mb: 3 }}>
          {myPods.map(p => (
            <Grid item xs={12} md={6} lg={4} key={p._id || p.id}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>{p.name}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{p.description}</Typography>
                  <Chip label={`Members: ${(p.members?.length ?? 0)}/${p.maxMembers ?? '-'}`} size="small" />
                  <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
                    <Button variant="outlined" color="error" onClick={() => leave(p._id || p.id)}>Leave</Button>
                    <Button variant="contained" onClick={() => openGroupChat(p)}>Open Group Chat</Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Typography variant="h6" sx={{ mb: 1 }}>Explore Pods</Typography>
        <Grid container spacing={3}>
          {pods.map(p => (
            <Grid item xs={12} md={6} lg={4} key={p._id || p.id}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>{p.name}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{p.description}</Typography>
                  <Chip label={p.skills?.join(', ') || 'Skills'} size="small" sx={{ mr: 1 }} />
                  <Chip label={`Members: ${(p.members?.length ?? 0)}/${p.maxMembers ?? '-'}`} size="small" />
                  <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
                    {myIds.has(p._id || p.id) ? (
                      <Button variant="outlined" color="error" onClick={() => leave(p._id || p.id)}>Leave</Button>
                    ) : (
                      <Button variant="contained" onClick={() => join(p._id || p.id)}>Join</Button>
                    )}
                    {myIds.has(p._id || p.id) && (
                      <Button variant="contained" onClick={() => openGroupChat(p)}>Open Group Chat</Button>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
      {chatOpen && (
        <RealTimeChat open={chatOpen} onClose={() => setChatOpen(false)} selectedUser={chatTarget} />
      )}
    </Box>
  );
};

export default StudentPods;


