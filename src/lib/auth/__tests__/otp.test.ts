import { describe, it, expect } from 'vitest';
import { generateOtp } from '../otp';

describe('OTP Generation', () => {
  it('generates a 6-digit string', () => {
    const otp = generateOtp();
    expect(otp).toMatch(/^\d{6}$/);
  });

  it('generates different OTPs on each call', () => {
    const otps = new Set(Array.from({ length: 20 }, () => generateOtp()));
    // With 6-digit OTPs and 20 samples, collisions are extremely rare
    expect(otps.size).toBeGreaterThan(15);
  });

  it('generates only numeric characters', () => {
    for (let i = 0; i < 50; i++) {
      const otp = generateOtp();
      expect(Number.isInteger(Number(otp))).toBe(true);
      expect(otp.length).toBe(6);
    }
  });
});
