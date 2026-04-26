'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/hooks/useAuth';

export default function Dashboard() {
  const { user, isLoading, logout, refreshToken } = useAuth();
  const [refreshStatus, setRefreshStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  async function handleRefresh() {
    setRefreshStatus('loading');
    const { success } = await refreshToken();
    if (success) setRefreshStatus('success');
    else setRefreshStatus('error');
  }

  if (isLoading) {
    return (
      <div style={{ padding: '20px', fontFamily: 'monospace', color: 'black', background: 'white', minHeight: '100vh' }}>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px', fontFamily: 'monospace', maxWidth: '600px', margin: '0 auto', color: 'black', background: 'white', minHeight: '100vh' }}>
      <h1 style={{ color: '#16a34a' }}>Dashboard</h1>

      {user && (
        <div style={{ marginBottom: '20px', padding: '15px', backgroundColor: '#f0fdf4', border: '2px solid #16a34a', borderRadius: '8px' }}>
          <h2 style={{ color: '#15803d', marginTop: 0 }}>User Details</h2>

          <div style={{ marginBottom: '10px' }}>
            <strong>Email:</strong>
            <p style={{ margin: '5px 0', paddingLeft: '10px' }}>{user.email}</p>
          </div>

          <div style={{ marginBottom: '10px' }}>
            <strong>User ID:</strong>
            <p style={{ margin: '5px 0', paddingLeft: '10px', wordBreak: 'break-all', fontSize: '12px' }}>{user.id}</p>
          </div>

          {user.preferredNickname && (
            <div style={{ marginBottom: '10px' }}>
              <strong>Nickname:</strong>
              <p style={{ margin: '5px 0', paddingLeft: '10px' }}>{user.preferredNickname}</p>
            </div>
          )}

          {user.age && (
            <div style={{ marginBottom: '10px' }}>
              <strong>Age:</strong>
              <p style={{ margin: '5px 0', paddingLeft: '10px' }}>{user.age}</p>
            </div>
          )}

          {user.dateOfBirth && (
            <div style={{ marginBottom: '10px' }}>
              <strong>Date of Birth:</strong>
              <p style={{ margin: '5px 0', paddingLeft: '10px' }}>{user.dateOfBirth}</p>
            </div>
          )}

          {user.createdAt && (
            <div style={{ marginBottom: '10px' }}>
              <strong>Account Created:</strong>
              <p style={{ margin: '5px 0', paddingLeft: '10px' }}>{new Date(user.createdAt).toLocaleString()}</p>
            </div>
          )}
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <button
          onClick={handleRefresh}
          disabled={refreshStatus === 'loading'}
          style={{
            padding: '10px 20px',
            cursor: refreshStatus === 'loading' ? 'not-allowed' : 'pointer',
            backgroundColor: '#2563eb',
            color: 'white',
            border: 'none',
            opacity: refreshStatus === 'loading' ? 0.7 : 1,
          }}
        >
          {refreshStatus === 'loading' ? 'Refreshing...' : 'Test Refresh'}
        </button>

        <button
          onClick={logout}
          style={{
            padding: '10px 20px',
            cursor: 'pointer',
            backgroundColor: '#ff6b6b',
            color: 'white',
            border: 'none',
          }}
        >
          Logout
        </button>

        {refreshStatus === 'success' && (
          <span style={{ color: '#16a34a', fontSize: '14px' }}>New access token issued.</span>
        )}
        {refreshStatus === 'error' && (
          <span style={{ color: '#dc2626', fontSize: '14px' }}>Refresh token expired — logging out.</span>
        )}
      </div>
    </div>
  );
}
