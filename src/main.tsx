import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Site Unzoomable Handler: locks website zoom except for product images
if (typeof window !== 'undefined') {
  const isZoomableProductTarget = (target: EventTarget | null): boolean => {
    if (!target || !(target instanceof Element)) return false;
    return !!target.closest('.product-image-zoomable, .product-image-lightbox');
  };

  // Prevent trackpad Ctrl + wheel pinch zoom on document outside product images
  document.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey && !isZoomableProductTarget(e.target)) {
        e.preventDefault();
      }
    },
    { passive: false }
  );

  // Prevent iOS pinch gesture zoom outside product images
  document.addEventListener(
    'gesturestart',
    (e) => {
      if (!isZoomableProductTarget(e.target)) {
        e.preventDefault();
      }
    },
    { passive: false }
  );

  document.addEventListener(
    'gesturechange',
    (e) => {
      if (!isZoomableProductTarget(e.target)) {
        e.preventDefault();
      }
    },
    { passive: false }
  );

  // Prevent double-tap zoom on mobile devices outside product images
  let lastTouchEndTime = 0;
  document.addEventListener(
    'touchend',
    (e) => {
      const now = Date.now();
      if (now - lastTouchEndTime <= 300 && !isZoomableProductTarget(e.target)) {
        e.preventDefault();
      }
      lastTouchEndTime = now;
    },
    { passive: false }
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
