import React, { useEffect, useState } from 'react';
import { Fab, Zoom } from '@mui/material';
import { KeyboardArrowUp } from '@mui/icons-material';

const GRID_SIZE = 48;

/**
 * App-wide decorative backdrop + scroll effects.
 * - Aurora blobs on two parallax layers (far/near) that drift on their own
 * - A grid that scrolls slower than the page
 * - A warm tint that fades in the further you scroll
 * - A soft spotlight that follows the cursor
 * - A scroll progress bar and a back-to-top button
 *
 * Scroll/mouse values are written to CSS variables on <html> once per frame,
 * so all the motion is plain composited CSS (see index.css).
 */
const AnimatedBackground = () => {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const max = Math.max(1, root.scrollHeight - window.innerHeight);
      root.style.setProperty('--scroll-y', y.toFixed(1));
      root.style.setProperty('--scroll-p', Math.min(1, y / max).toFixed(4));
      root.style.setProperty('--grid-y', `${-((y * 0.25) % GRID_SIZE)}px`);
      setShowTop(y > 480);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onMove = (e) => {
      root.style.setProperty('--mx', `${e.clientX}px`);
      root.style.setProperty('--my', `${e.clientY}px`);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <>
      <div className="bg-canvas" aria-hidden="true">
        <div className="bg-layer bg-layer--far">
          <span className="bg-blob bg-blob--indigo" />
          <span className="bg-blob bg-blob--sky" />
        </div>
        <div className="bg-layer bg-layer--near">
          <span className="bg-blob bg-blob--violet" />
          <span className="bg-blob bg-blob--pink" />
        </div>
        <div className="bg-tint" />
        <div className="bg-grid" />
        <div className="bg-spotlight" />
      </div>

      <div className="scroll-progress" aria-hidden="true" />

      <Zoom in={showTop}>
        <Fab
          color="primary"
          size="medium"
          aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          sx={{ position: 'fixed', right: 24, bottom: 24, zIndex: 1250 }}
        >
          <KeyboardArrowUp />
        </Fab>
      </Zoom>
    </>
  );
};

export default AnimatedBackground;
