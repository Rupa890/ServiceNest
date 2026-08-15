import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import LocationSearch from '../components/maps/LocationSearch';
import Card from '../components/ui/Card';
import Spinner from '../components/ui/Spinner';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import { FiTool, FiArrowRight, FiStar } from 'react-icons/fi';

const Home = () => {
  const [services, setServices] = useState([]);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [servicesRes, providersRes] = await Promise.all([
          api.get('/services?limit=8'),
          api.get('/providers?limit=4')
        ]);
        
        if (servicesRes.data.success) {
          setServices(servicesRes.data.data);
        }
        
        if (providersRes.data.success) {
          setProviders(providersRes.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch landing page data', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  const handleLocationSelect = (location) => {
    // Navigate to providers search page with coordinates
    navigate(`/providers?lat=${location.lat}&lng=${location.lng}&address=${encodeURIComponent(location.address)}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section style={{ 
        background: 'linear-gradient(135deg, #0070f3 0%, #00c6ff 100%)', 
        color: 'white',
        padding: 'var(--spacing-12) var(--spacing-4)',
        textAlign: 'center',
        borderRadius: 'var(--radius-lg)',
        marginBottom: 'var(--spacing-12)'
      }}>
        <div className="container">
          <h1 style={{ fontSize: '3rem', marginBottom: 'var(--spacing-4)', fontWeight: 'bold' }}>
            Expert Services, Right at Your Doorstep
          </h1>
          <p style={{ fontSize: '1.25rem', marginBottom: 'var(--spacing-8)', opacity: 0.9, maxWidth: '600px', margin: '0 auto' }}>
            Book trusted local professionals for your home needs. From plumbing to cleaning, we've got you covered.
          </p>
          
          <div style={{ maxWidth: '600px', margin: '0 auto', marginBottom: 'var(--spacing-4)' }}>
            <LocationSearch 
              onLocationSelect={handleLocationSelect} 
              placeholder="Enter your address to find nearby professionals..." 
            />
          </div>
        </div>
      </section>

      <div className="container">
        {/* Service Categories Section */}
        <section className="mb-12" style={{ marginBottom: '4rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-6)' }}>
            <h2 style={{ fontSize: '2rem', fontWeight: 'bold' }}>Explore Services</h2>
            <Button variant="outline" onClick={() => navigate('/providers')}>View All</Button>
          </div>
          
          {loading ? <Spinner size="40px" /> : (
            <div className="grid md:grid-cols-3 lg:grid-cols-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))' }}>
              {services.map(service => (
                <Card 
                  key={service._id} 
                  onClick={() => navigate(`/providers?category=${service._id}`)}
                  style={{ padding: 'var(--spacing-6)', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--spacing-4)' }}
                >
                  <div style={{ 
                    width: '64px', height: '64px', borderRadius: '50%', 
                    backgroundColor: 'var(--color-secondary)', display: 'flex', 
                    alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)' 
                  }}>
                    <FiTool size={32} />
                  </div>
                  <div>
                    <h3 style={{ fontWeight: 'bold', fontSize: '1.25rem' }}>{service.title}</h3>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>Starts at ₹{service.basePrice}</p>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Popular Providers Section */}
        <section className="mb-12" style={{ marginBottom: '4rem' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: 'var(--spacing-6)' }}>Top Rated Professionals</h2>
          
          {loading ? <Spinner size="40px" /> : (
            <div className="grid md:grid-cols-2 lg:grid-cols-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
              {providers.map(provider => (
                <Card 
                  key={provider._id} 
                  onClick={() => navigate(`/providers/${provider._id}`)}
                >
                  <div style={{ padding: 'var(--spacing-4)', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-2)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-4)' }}>
                      <div style={{ 
                        width: '48px', height: '48px', borderRadius: '50%', 
                        backgroundColor: '#ddd', backgroundImage: `url(${provider.avatar || ''})`, 
                        backgroundSize: 'cover'
                      }} />
                      <div>
                        <h4 style={{ fontWeight: 'bold', fontSize: '1.125rem' }}>{provider.name}</h4>
                        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>{provider.category?.title || 'Professional'}</p>
                      </div>
                    </div>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'var(--spacing-2)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--color-warning)' }}>
                        <FiStar fill="currentColor" />
                        <span style={{ color: 'var(--color-text)', fontWeight: '500' }}>
                          {provider.rating?.average?.toFixed(1) || 'New'}
                        </span>
                        <span style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                          ({provider.rating?.count || 0})
                        </span>
                      </div>
                      
                      <Badge variant={provider.availability?.isAvailable ? 'success' : 'gray'}>
                        {provider.availability?.isAvailable ? 'Available' : 'Busy'}
                      </Badge>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>
        
        {/* How it Works */}
        <section style={{ backgroundColor: 'var(--color-surface)', padding: 'var(--spacing-8)', borderRadius: 'var(--radius-lg)', textAlign: 'center', marginBottom: 'var(--spacing-12)' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: 'var(--spacing-8)' }}>How ServiceNest Works</h2>
          <div className="grid md:grid-cols-3" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
            <div>
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--color-primary)', marginBottom: 'var(--spacing-2)' }}>1</div>
              <h4 style={{ fontWeight: 'bold', marginBottom: 'var(--spacing-2)' }}>Search</h4>
              <p style={{ color: 'var(--color-text-muted)' }}>Find the service you need or search by your location.</p>
            </div>
            <div>
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--color-primary)', marginBottom: 'var(--spacing-2)' }}>2</div>
              <h4 style={{ fontWeight: 'bold', marginBottom: 'var(--spacing-2)' }}>Book</h4>
              <p style={{ color: 'var(--color-text-muted)' }}>Select a trusted professional and schedule a time.</p>
            </div>
            <div>
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--color-primary)', marginBottom: 'var(--spacing-2)' }}>3</div>
              <h4 style={{ fontWeight: 'bold', marginBottom: 'var(--spacing-2)' }}>Relax</h4>
              <p style={{ color: 'var(--color-text-muted)' }}>Get your job done with quality and peace of mind.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Home;
