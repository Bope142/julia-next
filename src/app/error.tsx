'use client';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--bg)',
      color: 'var(--text)',
      fontFamily: 'var(--font-inter), Inter, sans-serif',
      gap: '16px',
    }}>
      <div style={{ fontSize: '48px', fontWeight: 800, color: 'var(--red)' }}>Erreur</div>
      <div style={{ fontSize: '18px', fontWeight: 600 }}>Une erreur est survenue</div>
      <p style={{ color: 'var(--text-muted)', fontSize: '14px', maxWidth: '400px', textAlign: 'center' }}>
        {error.message || 'Quelque chose s\u0027est mal passé. Veuillez réessayer.'}
      </p>
      <button
        onClick={reset}
        style={{
          marginTop: '16px',
          padding: '10px 24px',
          borderRadius: '10px',
          background: 'var(--accent)',
          color: '#fff',
          fontWeight: 600,
          fontSize: '14px',
          border: 'none',
          cursor: 'pointer',
        }}
      >
        Réessayer
      </button>
    </div>
  );
}
