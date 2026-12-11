import { useState } from 'react';
import { profile } from '../data.js';
import { API } from '../api.js';

const EMPTY = { name: '', email: '', message: '' };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// the same rules as the server, so mistakes show up before anything is sent
function validate(f) {
  const errors = {};
  if (f.name.trim().length < 2) errors.name = 'Please enter your name (2 to 80 characters).';
  if (!EMAIL.test(f.email.trim())) errors.email = 'Please enter a valid email address.';
  if (f.message.trim().length < 10) errors.message = 'Please write 10 to 2000 characters.';
  return errors;
}

// A controlled form that POSTs to /api/contact.
function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent | failed
  const [failure, setFailure] = useState('');

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    if (status !== 'sending') setStatus('idle');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      e.target.elements[first].focus();
      return;
    }
    setStatus('sending');
    try {
      const res = await fetch(`${API}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 201) {
        setForm(EMPTY);
        setStatus('sent');
        return;
      }
      if (data.errors) setErrors(data.errors);
      setFailure(data.error || 'Please check the form and try again.');
      setStatus('failed');
    } catch {
      setFailure('Could not reach the server. Please try again in a minute.');
      setStatus('failed');
    }
  }

  const field = (name, label, props, Tag = 'input') => (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <Tag id={name} name={name} value={form[name]} onChange={handleChange} aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `${name}-error` : undefined} {...props} />
      {errors[name] && <p id={`${name}-error`} className="error">{errors[name]}</p>}
    </div>
  );

  return (
    <>
      <h1>Get in <span className="marker">touch</span></h1>
      <p className="lead">
        Messages are sent to my Express server. This is a course project, so for anything important email{' '}
        <a href={`mailto:${profile.email}`}>{profile.email}</a>.
      </p>
      <form className="card form" onSubmit={handleSubmit} noValidate>
        {field('name', 'Name', { autoComplete: 'name', maxLength: 80 })}
        {field('email', 'Email', { type: 'email', autoComplete: 'email', maxLength: 120 })}
        {field('message', 'Message', { rows: 4, maxLength: 2000 }, 'textarea')}
        <button type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Sending...' : 'Send'}</button>
        <p className="success" role="status">{status === 'sent' ? 'Thank you. Your message reached the server.' : ''}</p>
        {status === 'failed' && <p className="error" role="alert">{failure}</p>}
      </form>
    </>
  );
}

export default Contact;
