import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router';

/**
 * Example: Login component with Google Sign-In and Phone OTP
 * 
 * This shows how to integrate the authentication methods.
 * You can add this to your existing login page.
 */

export function AuthMethodsExample() {
  const { signInWithGoogle, sendPhoneOtp, verifyPhoneOtp, otpConfirmation } = useAuth();
  const navigate = useNavigate();
  
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setError(null);
    setLoading(true);
    
    try {
      const user = await signInWithGoogle();
      
      if (user) {
        // Navigate to profile creation or dashboard
        navigate('/create-profile');
      }
    } catch (err: any) {
      setError(err.message || 'Google sign-in failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    if (!phoneNumber.startsWith('+')) {
      setError('Phone number must include country code (e.g., +1234567890)');
      return;
    }

    setLoading(true);
    
    try {
      await sendPhoneOtp(phoneNumber);
      setShowOtpInput(true);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    if (otpCode.length !== 6) {
      setError('OTP code must be 6 digits');
      return;
    }

    setLoading(true);
    
    export function AuthMethodsExample() {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
          <div className="max-w-md w-full space-y-4 bg-white p-8 rounded-lg shadow-md text-center">
            <h2 className="text-2xl font-bold text-gray-900">Backend Authentication</h2>
            <p className="text-sm text-gray-600">
              This project now uses backend email/password authentication only. Google and phone OTP
              examples were removed.
            </p>
          </div>
        </div>
      );
    }

