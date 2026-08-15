import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const ProviderRegister = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    category: '',
    experience: '',
  });
  const [services, setServices] = useState([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await api.get('/services');
        setServices(res.data.data);
      } catch (err) {
        console.error('Failed to fetch services for category selection', err);
      }
    };
    fetchServices();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await register({ ...formData, experience: Number(formData.experience) }, 'provider');
      navigate('/provider/dashboard');
    } catch (err) {
      if (err.response?.data?.errors) {
        setError(err.response.data.errors.map(e => e.msg).join(', '));
      } else {
        setError(err.response?.data?.message || 'Registration failed.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '0 auto' }}>
      <h2>Provider Register</h2>
      {error && <div style={{ color: 'red', marginBottom: '1rem' }}>{error}</div>}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div>
          <label htmlFor="name">Name</label>
          <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} required style={{ width: '100%', padding: '0.5rem' }} />
        </div>
        <div>
          <label htmlFor="email">Email</label>
          <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} required style={{ width: '100%', padding: '0.5rem' }} />
        </div>
        <div>
          <label htmlFor="password">Password</label>
          <input type="password" id="password" name="password" value={formData.password} onChange={handleChange} required minLength={6} style={{ width: '100%', padding: '0.5rem' }} />
        </div>
        <div>
          <label htmlFor="phone">Phone (10 digits)</label>
          <input type="tel" id="phone" name="phone" value={formData.phone} onChange={handleChange} required pattern="[0-9]{10}" style={{ width: '100%', padding: '0.5rem' }} />
        </div>
        <div>
          <label htmlFor="category">Category (Service)</label>
          <select id="category" name="category" value={formData.category} onChange={handleChange} required style={{ width: '100%', padding: '0.5rem' }}>
            <option value="">Select a service category...</option>
            {services.map(s => (
              <option key={s._id} value={s._id}>{s.title}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="experience">Experience (Years)</label>
          <input type="number" id="experience" name="experience" value={formData.experience} onChange={handleChange} required min={0} style={{ width: '100%', padding: '0.5rem' }} />
        </div>
        <button type="submit" disabled={isLoading} style={{ padding: '0.5rem' }}>
          {isLoading ? 'Registering...' : 'Register as Provider'}
        </button>
      </form>
      <p style={{ marginTop: '1rem' }}>
        Already a provider? <Link to="/provider/login">Login here</Link>.
      </p>
    </div>
  );
};

export default ProviderRegister;
