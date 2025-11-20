// components/HereMap.client.js
'use client';

import { useEffect, useRef, useState } from 'react';

export default function HereMap() {
  const ref = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function init() {
      // 1) load config.json from public folder
      const cfgResp = await fetch('/config.json');
      if (!cfgResp.ok) {
        console.error('Cannot load config.json');
        return;
      }
      const cfg = await cfgResp.json();
      const apikey = cfg.here_apikey;
      if (!apikey) {
        console.error('HERE API key missing in config.json');
        return;
      }

      // 2) dynamically load required HERE JS files
      // Based on HERE quickstart examples: mapsjs-core, mapsjs-service, mapsjs-ui, mapsjs-mapevents
      // (versions like v3/3.1 are commonly used; HERE docs show how to include these modules). :contentReference[oaicite:3]{index=3}
      const scripts = [
        'https://js.api.here.com/v3/3.1/mapsjs-core.js',
        'https://js.api.here.com/v3/3.1/mapsjs-service.js',
        'https://js.api.here.com/v3/3.1/mapsjs-ui.js',
        'https://js.api.here.com/v3/3.1/mapsjs-mapevents.js'
      ];

      // helper: inject script sequentially and await it
      async function loadScript(src) {
        return new Promise((resolve, reject) => {
          if (document.querySelector(`script[src="${src}"]`)) {
            return resolve();
          }
          const s = document.createElement('script');
          s.src = src;
          s.async = true;
          s.onerror = (e) => reject(e);
          s.onload = () => resolve();
          document.head.appendChild(s);
        });
      }

      try {
        for (const scr of scripts) await loadScript(scr);
      } catch (err) {
        console.error('Failed to load HERE script', err);
        return;
      }

      // 3) initialize the HERE platform & map
      // The HERE JS API exposes "H" on window after loading scripts.
      if (!window.H) {
        console.error('HERE API object (H) not available after loading scripts');
        return;
      }

      // Initialize platform
      const platform = new window.H.service.Platform({
        apikey: apikey
      });

      const defaultLayers = platform.createDefaultLayers();

      // create a map instance
      const map = new window.H.Map(
        ref.current,
        defaultLayers.vector.normal.map,
        {
          center: { lat: 52.51, lng: 13.4 },
          zoom: 6,
          pixelRatio: window.devicePixelRatio || 1
        }
      );

      // add behavior and UI
      const mapEvents = new window.H.mapevents.MapEvents(map);
      const behavior = new window.H.mapevents.Behavior(mapEvents);
      const ui = window.H.ui.UI.createDefault(map, defaultLayers);

      // responsiveness on resize
      window.addEventListener('resize', () => map.getViewPort().resize());

      // keep references for cleanup
      if (mounted) {
        setReady(true);
      }

      // optional: add a sample marker
      const marker = new window.H.map.Marker({ lat: 52.51, lng: 13.4 });
      map.addObject(marker);

      // cleanup on unmount
      return () => {
        map.dispose();
      };
    }

    const cleanupPromise = init();

    return () => {
      mounted = false;
      // try to call cleanup if provided
      cleanupPromise && cleanupPromise.then(f => { if (typeof f === 'function') f(); }).catch(()=>{});
    };
  }, []);

  return (
    <div style={{ width: '100%', height: '100vh' }}>
      <div ref={ref} style={{ width: '100%', height: '100%' }} />
      {!ready && <div style={{position:'absolute', top:8, left:8, padding:'6px 8px', background:'rgba(255,255,255,0.9)'}}>Loading map...</div>}
    </div>
  );
}
