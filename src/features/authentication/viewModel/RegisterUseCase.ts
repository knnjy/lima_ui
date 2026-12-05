import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signOut, signUp } from '../model/auth_model';

export function useRegisterViewModel() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (
    event: React.FormEvent,
    hasReadLegalDocuments = false,
  ) => {
    event.preventDefault();
    setError(null);


    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!agree) {
      setError('You must agree to the terms to continue.');
      return;
    }
    if (!hasReadLegalDocuments) {
      setError('You must read the terms and privacy policy to continue.');
      return;
    }

    setLoading(true);
    const { error: signOutError } = await signOut();
    if (signOutError) {
      setLoading(false);
      setError(signOutError.message);
      return;
    }

    const { error: signUpError } = await signUp(
      email.trim(),
      password,
    );
    setLoading(false);

    if (signUpError) {
      if (
        signUpError.code === 'user_already_exists' ||
        signUpError.code === 'email_exists'
      ) {
        navigate('/verify-email', { state: { email: email.trim() } });
        return;
      }

      setError(signUpError.message);
      return;
    }

    navigate('/verify-email', { state: { email: email.trim() } });
  };

  return {
    email,
    password,
    confirmPassword,
    showPassword,
    agree,
    loading,
    error,
    setEmail,
    setPassword,
    setConfirmPassword,
    setShowPassword,
    setAgree,
    handleSubmit,
  };
}
