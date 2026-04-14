import { useState, useEffect, useRef } from 'react';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export default function useAlerts() {
  const [alerts, setAlerts] = useState([]);
  const esRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    // SSE for real-time alerts
    const connectSSE = () => {
      const es = new EventSource(`${API_BASE}/alerts/stream?token=${token}`);
      esRef.current = es;

      es.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data);
          setAlerts(data);
        } catch {}
      };

      es.onerror = () => {
        es.close();
        // Fallback: poll every 60s on SSE error
        setTimeout(connectSSE, 60000);
      };
    };

    connectSSE();
    return () => esRef.current?.close();
  }, []);

  return alerts;
}
