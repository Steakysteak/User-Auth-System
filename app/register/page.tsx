'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function Register() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [age, setAge] = useState('');
  const [dob, setDob] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [success, setSuccess] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrors([]);
    setSuccess('');

    try {
      const body: any = { email, password };
      if (nickname) body.preferredNickname = nickname;
      if (age) body.age = parseInt(age);
      if (dob) body.dateOfBirth = dob;

      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrors(data.errors ?? [data.error ?? 'Registration failed']);
        return;
      }

      setSuccess('Registration successful! Redirecting to login...');
      setTimeout(() => {
        router.push('/login');
      }, 1500);
    } catch (err: any) {
      setErrors([err.message]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '24px', fontFamily: 'monospace', maxWidth: '400px', margin: '50px auto', background: 'white', color: 'black', border: '2px solid #16a34a', borderRadius: '8px' }}>
      <h1 style={{ color: '#16a34a', marginTop: 0 }}>Sign Up</h1>

      {errors.length > 0 && (
        <div style={{ color: 'red', marginBottom: '15px', padding: '10px', backgroundColor: '#ffe0e0', border: '1px solid red' }}>
          {errors.length === 1 ? (
            errors[0]
          ) : (
            <ul style={{ margin: 0, paddingLeft: '18px' }}>
              {errors.map((msg, i) => <li key={i}>{msg}</li>)}
            </ul>
          )}
        </div>
      )}

      {success && (
        <div style={{ color: 'green', marginBottom: '15px', padding: '10px', backgroundColor: '#e0ffe0', border: '1px solid green' }}>
          {success}
        </div>
      )}

      <form onSubmit={handleRegister}>
        <div style={{ marginBottom: '15px' }}>
          <label>Email:</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ display: 'block', width: '100%', padding: '8px', marginTop: '5px', border: '1px solid black' }}
          />
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label>Password:</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="min 6 characters"
            required
            style={{ display: 'block', width: '100%', padding: '8px', marginTop: '5px', border: '1px solid black' }}
          />
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label>Nickname (optional):</label>
          <input
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            style={{ display: 'block', width: '100%', padding: '8px', marginTop: '5px', border: '1px solid black' }}
          />
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label>Age (optional):</label>
          <input
            type="number"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            min="1"
            max="150"
            style={{ display: 'block', width: '100%', padding: '8px', marginTop: '5px', border: '1px solid black' }}
          />
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label>Date of Birth (optional, YYYY-MM-DD):</label>
          <input
            type="text"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            placeholder="2000-01-15"
            style={{ display: 'block', width: '100%', padding: '8px', marginTop: '5px' }}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{ padding: '10px 20px', cursor: loading ? 'not-allowed' : 'pointer', width: '100%', backgroundColor: '#16a34a', color: 'white', border: 'none', borderRadius: '4px', opacity: loading ? 0.7 : 1 }}
        >
          {loading ? 'Signing up...' : 'Sign Up'}
        </button>
      </form>

      <div style={{ marginTop: '20px', textAlign: 'center' }}>
        <p>Already have an account? <Link href="/login" style={{ color: '#16a34a', textDecoration: 'underline' }}>Log in</Link></p>
      </div>
    </div>
  );
}
