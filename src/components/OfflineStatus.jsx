import { useEffect, useState } from 'react';

export default function OfflineStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        zIndex: 9999,
        padding: '10px 16px',
        borderRadius: '20px',
        fontWeight: '600',
        fontSize: '14px',
        backgroundColor: isOnline ? '#d1fae5' : '#fef3c7',
        color: isOnline ? '#065f46' : '#92400e',
        border: `2px solid ${isOnline ? '#10b981' : '#f59e0b'}`,
        boxShadow: '0 3px 10px rgba(0,0,0,0.15)',
      }}
    >
      {isOnline
        ? '🟢 Online — Data saved locally'
        : '🟠 Offline — Activities saved on this device'}
    </div>
  );
}