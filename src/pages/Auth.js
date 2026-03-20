// src/pages/Auth.js
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';
import toast from 'react-hot-toast';

// Temporary frontend admin allowlist.
// Use lowercase emails only.
const ADMIN_EMAILS = ['admin@dushancaterers.lk'];

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const cleanEmail = form.email.trim().toLowerCase();
      const result = await login(cleanEmail, form.password);

      console.log('AUTH UID:', result.user.uid);
      console.log('LOGIN EMAIL:', cleanEmail);

      let role = 'customer';

      // 1) Temporary override for known admin accounts
      if (ADMIN_EMAILS.includes(cleanEmail)) {
        console.log('ADMIN EMAIL MATCHED');
        role = 'admin';
      } else {
        // 2) Try Firestore by UID doc id
        const userRef = doc(db, 'users', result.user.uid);
        const userDoc = await getDoc(userRef);

        console.log('UID DOC EXISTS:', userDoc.exists());

        if (userDoc.exists()) {
          const userData = userDoc.data();
          console.log('UID USER DATA:', userData);
          console.log('UID ROLE:', userData.role);
          role = userData.role || 'customer';
        } else {
          // 3) Try Firestore by customerId
          console.log('UID document not found. Trying customerId lookup...');

          const byCustomerId = query(
            collection(db, 'users'),
            where('customerId', '==', result.user.uid)
          );
          const customerSnap = await getDocs(byCustomerId);

          console.log('CUSTOMER ID QUERY EMPTY:', customerSnap.empty);

          if (!customerSnap.empty) {
            const userData = customerSnap.docs[0].data();
            console.log('CUSTOMER USER DATA:', userData);
            console.log('CUSTOMER ROLE:', userData.role);
            role = userData.role || 'customer';
          } else {
            // 4) Try Firestore by email
            console.log('customerId lookup failed. Trying email lookup...');

            const byEmail = query(
              collection(db, 'users'),
              where('email', '==', cleanEmail)
            );
            const emailSnap = await getDocs(byEmail);

            console.log('EMAIL QUERY EMPTY:', emailSnap.empty);

            if (!emailSnap.empty) {
              const userData = emailSnap.docs[0].data();
              console.log('EMAIL USER DATA:', userData);
              console.log('EMAIL ROLE:', userData.role);
              role = userData.role || 'customer';
            } else {
              console.log('No Firestore user found for this login.');
            }
          }
        }
      }

      toast.success('Welcome back!');
      navigate(role === 'admin' ? '/admin' : '/dashboard');
    } catch (error) {
      console.error('LOGIN ERROR:', error);
      toast.error('Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="auth-logo">DC</div>
          <h2>Welcome Back</h2>
          <p>Login to manage your catering orders</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-control"
              required
              placeholder="your@email.com"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              required
              placeholder="••••••••"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
            />
          </div>

          <button
            type="submit"
            className="btn btn-gold"
            style={{ width: '100%', marginTop: 8 }}
            disabled={loading}
          >
            {loading ? <><i className="bi bi-hourglass-split me-1"/>Logging in...</> : <><i className="bi bi-box-arrow-in-right me-1"/>Login</>}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: 'var(--gold)', fontWeight: 600 }}>
              Register here
            </Link>
          </p>
          <p style={{ marginTop: 8 }}>
            <small style={{ color: '#aaa' }}>Admin? Login with your admin credentials.</small>
          </p>
        </div>
      </div>

      <AuthStyles />
    </div>
  );
}

export function Register() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirm: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.password !== form.confirm) {
      toast.error('Passwords do not match.');
      return;
    }

    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);

    try {
      await signup(
        form.email.trim().toLowerCase(),
        form.password,
        form.name,
        form.phone
      );
      toast.success('Account created successfully!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(
        error.message?.includes('email-already-in-use')
          ? 'Email already registered.'
          : 'Registration failed.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 500 }}>
        <div className="auth-brand">
          <div className="auth-logo">DC</div>
          <h2>Create Account</h2>
          <p>Join Dushan Caterers to customize your menus</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid-2" style={{ gap: 16 }}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                className="form-control"
                required
                placeholder="Your full name"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input
                className="form-control"
                placeholder="0777 XXX XXX"
                value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-control"
              required
              placeholder="your@email.com"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
            />
          </div>

          <div className="grid-2" style={{ gap: 16 }}>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-control"
                required
                placeholder="Min. 6 characters"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input
                type="password"
                className="form-control"
                required
                placeholder="Repeat password"
                value={form.confirm}
                onChange={e => setForm({ ...form, confirm: e.target.value })}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-gold"
            style={{ width: '100%', marginTop: 8 }}
            disabled={loading}
          >
            {loading ? <><i className="bi bi-hourglass-split me-1"/>Creating account...</> : <><i className="bi bi-person-plus-fill me-1"/>Create Account</>}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--gold)', fontWeight: 600 }}>
              Login here
            </Link>
          </p>
        </div>
      </div>

      <AuthStyles />
    </div>
  );
}

function AuthStyles() {
  return (
    <style>{`
      .auth-page {
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, #1A1A1A 0%, #2A2A2A 100%);
        padding: 100px 20px 40px;
      }

      .auth-card {
        background: white;
        border-radius: 16px;
        padding: 40px;
        width: 100%;
        max-width: 420px;
        box-shadow: 0 20px 60px rgba(0,0,0,0.4);
      }

      .auth-brand {
        text-align: center;
        margin-bottom: 32px;
      }

      .auth-logo {
        width: 60px;
        height: 60px;
        background: var(--gold);
        border-radius: 50%;
        margin: 0 auto 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: 'Cormorant Garamond', serif;
        font-size: 22px;
        font-weight: 700;
        color: var(--dark);
      }

      .auth-brand h2 {
        font-family: 'Cormorant Garamond', serif;
        font-size: 2rem;
        margin-bottom: 6px;
      }

      .auth-brand p {
        color: #888;
        font-size: 14px;
      }

      .auth-footer {
        text-align: center;
        margin-top: 24px;
        font-size: 14px;
      }
    `}</style>
  );
}