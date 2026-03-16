import Link from 'next/link';

export default function NotFound() {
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
      <div style={{ fontSize: '64px', fontWeight: 800, color: 'var(--accent-light)' }}>404</div>
      <div style={{ fontSize: '20px', fontWeight: 600 }}>Page introuvable</div>
      <p style={{ color: 'var(--text-muted)', fontSize: '15px', maxWidth: '400px', textAlign: 'center' }}>
        La page que vous recherchez n&apos;existe pas ou a été déplacée.
      </p>
      <Link
        href="/dashboard"
        style={{
          marginTop: '16px',
          padding: '10px 24px',
          borderRadius: '10px',
          background: 'var(--accent)',
          color: '#fff',
          fontWeight: 600,
          fontSize: '14px',
          textDecoration: 'none',
        }}
      >
        Retour au dashboard
      </Link>
    </div>
  );
}
