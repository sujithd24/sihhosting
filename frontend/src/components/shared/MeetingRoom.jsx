import React, { useEffect, useRef, useState } from 'react';
import { Box, CircularProgress } from '@mui/material';

const JITSI_DOMAIN = 'meet.jit.si';
const JITSI_SCRIPT_SRC = 'https://meet.jit.si/external_api.js';

const loadJitsiScript = () => {
  return new Promise((resolve, reject) => {
    if (window.JitsiMeetExternalAPI) return resolve();
    const script = document.createElement('script');
    script.src = JITSI_SCRIPT_SRC;
    script.async = true;
    script.onload = resolve;
    script.onerror = reject;
    document.body.appendChild(script);
  });
};

const MeetingRoom = ({ roomName, displayName, onEnd }) => {
  const containerRef = useRef(null);
  const apiRef = useRef(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const init = async () => {
      try {
        await loadJitsiScript();
        if (!isMounted || !containerRef.current) return;
        const options = {
          roomName: roomName,
          parentNode: containerRef.current,
          userInfo: { displayName: displayName || 'Guest' },
          configOverwrite: {
            disableDeepLinking: true,
          },
          interfaceConfigOverwrite: {
            APP_NAME: 'SIH Meet',
          },
          width: '100%',
          height: '100%',
        };
        apiRef.current = new window.JitsiMeetExternalAPI(JITSI_DOMAIN, options);
        apiRef.current.addListener('videoConferenceLeft', () => {
          if (onEnd) onEnd();
        });
      } catch (e) {
        console.error('Jitsi init error:', e);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    init();
    return () => {
      isMounted = false;
      try {
        apiRef.current && apiRef.current.dispose();
      } catch {}
    };
  }, [roomName, displayName, onEnd]);

  return (
    <Box sx={{ position: 'relative', width: '100%', height: '70vh', bgcolor: 'black', borderRadius: 1, overflow: 'hidden' }}>
      {loading && (
        <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <CircularProgress />
        </Box>
      )}
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
    </Box>
  );
};

export default MeetingRoom;


