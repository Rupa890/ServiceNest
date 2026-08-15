import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import LocationSearch from '../components/maps/LocationSearch';
import Card from '../components/ui/Card';
import Spinner from '../components/ui/Spinner';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import { FiStar, FiMapPin, FiFilter } from 'react-icons/fi';

const Providers = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [providers, setProviders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Filters
  const lat = searchParams.get('lat');
  const lng = searchParams.get('lng');
  const address = searchParams.get('address');
  const category = searchParams.get('category') || '';
  const available = searchParams.get('available') || '';

  useEffect(() => {
    // Fetch categories for filter dropdown
    const fetchCategories = async () => {
      try {
        const res = await api.get('/services');
        if (res.data.success) {
          setCategories(res.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch categories', err);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchProviders = async () => {
      setLoading(true);
      try {
        let endpoint = '/providers';
        const params = new URLSearchParams();
        
        if (category) params.append('category', category);
        if (available === 'true') params.append('available', 'true');
        
        if (lat && lng) {
          endpoint = '/providers/nearby';
          params.append('lat', lat);
          params.append('lng', lng);
          params.append('radius', '20'); // default 20km
        }

        const res = await api.get(`${endpoint}?${params.toString()}`);
        if (res.data.success) {
          setProviders(res.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch providers', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProviders();
  }, [lat, lng, category, available]);

  const handleFilterChange = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    setSearchParams(newParams);
  };

  const handleLocationSelect = (location) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('lat', location.lat);
    newParams.set('lng', location.lng);
    newParams.set('address', location.address);
    setSearchParams(newParams);
  };

  const clearLocation = () => {
    const newParams = new URLSearchParams(searchParams);
    newParams.delete('lat');
    newParams.delete('lng');
    newParams.delete('address');
    setSearchParams(newParams);
  };

  return (
    <div className="container" style={{ paddingTop: 'var(--spacing-8)' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-6)', marginBottom: 'var(--spacing-8)' }}>
        
        {/* Search Header */}
        <div style={{ display: 'flex', flexDirection: 'column', md: { flexDirection: 'row' }, gap: 'var(--spacing-4)', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>Find Professionals</h1>
            <p style={{ color: 'var(--color-text-muted)' }}>
              {address ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <FiMapPin /> Showing results near <strong>{address}</strong>
                  <button onClick={clearLocation} style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', textDecoration: 'underline' }}>Clear</button>
                </span>
              ) : (
                'Showing all available professionals'
              )}
            </p>
          </div>
          
          <div style={{ width: '100%', maxWidth: '400px' }}>
            <LocationSearch onLocationSelect={handleLocationSelect} placeholder="Change location..." />
          </div>
        </div>

        {/* Filters Bar */}
        <div style={{ 
          display: 'flex', gap: 'var(--spacing-4)', alignItems: 'center', 
          padding: 'var(--spacing-4)', backgroundColor: 'var(--color-surface)', 
          borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)',
          flexWrap: 'wrap'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '500' }}>
            <FiFilter /> Filters:
          </div>
          
          <select 
            value={category} 
            onChange={(e) => handleFilterChange('category', e.target.value)}
            style={{ padding: '0.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}
          >
            <option value="">All Categories</option>
            {categories.map(c => (
              <option key={c._id} value={c._id}>{c.title}</option>
            ))}
          </select>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
            <input 
              type="checkbox" 
              checked={available === 'true'} 
              onChange={(e) => handleFilterChange('available', e.target.checked ? 'true' : '')}
            />
            Available Now
          </label>
        </div>

      </div>

      {/* Results Grid */}
      {loading ? (
        <Spinner size="48px" />
      ) : providers.length === 0 ? (
        <EmptyState message="No professionals found matching your criteria." />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
          {providers.map(provider => (
            <Card key={provider._id} onClick={() => navigate(`/providers/${provider._id}`)}>
              <div style={{ padding: 'var(--spacing-6)' }}>
                <div style={{ display: 'flex', gap: 'var(--spacing-4)', marginBottom: 'var(--spacing-4)' }}>
                  <div style={{ 
                    width: '64px', height: '64px', borderRadius: '50%', 
                    backgroundColor: '#ddd', backgroundImage: `url(${provider.avatar || ''})`, 
                    backgroundSize: 'cover', flexShrink: 0
                  }} />
                  <div>
                    <h3 style={{ fontWeight: 'bold', fontSize: '1.25rem' }}>{provider.name}</h3>
                    <p style={{ color: 'var(--color-text-muted)' }}>{provider.category?.title || 'Professional'}</p>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--color-warning)', marginTop: '0.25rem' }}>
                      <FiStar fill="currentColor" />
                      <span style={{ color: 'var(--color-text)', fontWeight: '500' }}>
                        {provider.rating?.average?.toFixed(1) || 'New'}
                      </span>
                      <span style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                        ({provider.rating?.count || 0} reviews)
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--color-border)', paddingTop: 'var(--spacing-4)' }}>
                  <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                    <strong>{provider.experience}</strong> yrs exp • <strong>{provider.completedJobs || 0}</strong> jobs
                  </div>
                  <Badge variant={provider.availability?.isAvailable ? 'success' : 'gray'}>
                    {provider.availability?.isAvailable ? 'Available' : 'Busy'}
                  </Badge>
                </div>
                
                <Button variant="primary" style={{ width: '100%', marginTop: 'var(--spacing-4)' }} onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/providers/${provider._id}`);
                }}>
                  View Profile
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Providers;
