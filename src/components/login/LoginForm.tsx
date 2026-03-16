'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { FormInput } from '@/components/ui/FormInput';
import { OtpInput } from '@/components/ui/OtpInput';
import styles from './LoginForm.module.css';

const USE_API = process.env.NEXT_PUBLIC_USE_API === 'true';

export function LoginForm() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [otpValue, setOtpValue] = useState<string[]>(Array(6).fill(''));
  const [otpStatus, setOtpStatus] = useState<'idle' | 'filled' | 'success'>('idle');
  const [resendTimer, setResendTimer] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);

  // Resend timer countdown
  useEffect(() => {
    if (resendTimer <= 0) return;
    const interval = setInterval(() => {
      setResendTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [resendTimer]);

  const handleSendCode = useCallback(async () => {
    if (!email.trim() || !email.includes('@')) {
      setEmailError(true);
      setTimeout(() => setEmailError(false), 2000);
      return;
    }

    setError('');
    setLoading(true);

    if (USE_API) {
      try {
        const res = await fetch('/api/auth/otp/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email.trim() }),
        });

        if (!res.ok) {
          const data = await res.json();
          setError(data.error || 'Erreur lors de l\'envoi du code');
          setLoading(false);
          return;
        }

        setLoading(false);
        setStep(2);
        setResendTimer(60);
      } catch {
        setError('Erreur de connexion au serveur');
        setLoading(false);
      }
    } else {
      // Mock mode
      setTimeout(() => {
        setLoading(false);
        setStep(2);
        setResendTimer(60);
      }, 1200);
    }
  }, [email]);

  const handleVerify = useCallback(
    async (code: string) => {
      setError('');
      setLoading(true);

      if (USE_API) {
        try {
          const res = await fetch('/api/auth/otp/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: email.trim(), otp: code }),
          });

          if (!res.ok) {
            const data = await res.json();
            setError(data.error || 'Code invalide');
            setLoading(false);
            setOtpValue(Array(6).fill(''));
            setOtpStatus('idle');
            return;
          }

          // Success
          setOtpStatus('success');
          setTimeout(() => {
            setShowSuccess(true);
            setTimeout(() => {
              router.push('/dashboard');
            }, 2000);
          }, 600);
        } catch {
          setError('Erreur de connexion au serveur');
          setLoading(false);
        }
      } else {
        // Mock mode — set session cookie so middleware lets us through
        setTimeout(() => {
          document.cookie = 'julia_session=mock-session-token; path=/; max-age=604800; SameSite=Lax';
          setOtpStatus('success');
          setTimeout(() => {
            setShowSuccess(true);
            setTimeout(() => {
              router.push('/dashboard');
            }, 2000);
          }, 600);
        }, 1000);
      }
    },
    [router, email]
  );

  const handleResend = useCallback(async () => {
    if (resendTimer > 0) return;

    setError('');

    if (USE_API) {
      try {
        await fetch('/api/auth/otp/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email.trim() }),
        });
      } catch {
        // Silent fail on resend
      }
    }

    setResendTimer(60);
  }, [email, resendTimer]);

  const handleBackToEmail = useCallback(() => {
    setStep(1);
    setOtpValue(Array(6).fill(''));
    setOtpStatus('idle');
    setResendTimer(0);
    setError('');
  }, []);

  return (
    <>
      <div className={styles.panel}>
        <div className={styles.header}>
          {/* Mobile logo */}
          <div className={styles.mobileLogo}>
            <div className={styles.mobileLogoMark}>J</div>
            <div className={styles.mobileLogoText}>JULIA</div>
          </div>

          <h2 className={styles.title}>
            {step === 1 ? 'Connexion' : 'Verification'}
          </h2>
          <p className={styles.desc}>
            {step === 1
              ? 'Entrez votre adresse email pour recevoir un code de verification.'
              : 'Entrez le code a 6 chiffres envoye a votre adresse email.'}
          </p>
        </div>

        {/* Error message */}
        {error && <div className={styles.errorMsg}>{error}</div>}

        {/* Step 1: Email */}
        <div className={cn(styles.step, step === 1 && styles.stepActive)}>
          <FormInput
            id="email"
            label="Adresse email"
            type="email"
            placeholder="vous@entreprise.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendCode()}
            error={emailError}
            autoComplete="email"
            autoFocus
          />
          <Button
            fullWidth
            size="lg"
            loading={loading}
            onClick={handleSendCode}
          >
            Envoyer le code
          </Button>
        </div>

        {/* Step 2: OTP */}
        <div className={cn(styles.step, step === 2 && styles.stepActive)}>
          <div className={styles.emailInfo}>
            <div className={styles.dot} />
            <span>
              Code envoye a <strong>{email}</strong>
            </span>
          </div>

          <OtpInput
            value={otpValue}
            onChange={setOtpValue}
            onComplete={handleVerify}
            status={otpStatus}
          />

          <Button
            fullWidth
            size="lg"
            loading={loading}
            disabled={otpValue.some((v) => !v)}
            onClick={() => handleVerify(otpValue.join(''))}
          >
            Verifier
          </Button>

          <div className={styles.resendRow}>
            <span>Pas recu ?</span>
            <button
              className={cn(
                styles.resendLink,
                resendTimer > 0 && styles.resendDisabled
              )}
              onClick={handleResend}
            >
              Renvoyer le code {resendTimer > 0 && `(${resendTimer}s)`}
            </button>
          </div>

          <div className={styles.backLink}>
            <button className={styles.resendLink} onClick={handleBackToEmail}>
              ← Changer d&apos;adresse email
            </button>
          </div>
        </div>

        <div className={styles.footer}>
          <p>JULIA v1.0 — Plateforme intelligente de gestion de reunions</p>
        </div>
      </div>

      {/* Success Overlay */}
      {showSuccess && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.9)',
            backdropFilter: 'blur(20px)',
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            gap: '24px',
            animation: 'fadeIn 0.3s ease',
          }}
        >
          <div
            style={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              background: 'var(--green-glow)',
              border: '2px solid var(--green)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 36,
              animation: 'scaleIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
            }}
          >
            ✓
          </div>
          <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: '-0.5px' }}>
            Bienvenue sur JULIA
          </div>
          <div style={{ fontSize: 15, color: 'var(--text-secondary)' }}>
            Redirection vers votre tableau de bord...
          </div>
        </div>
      )}
    </>
  );
}
