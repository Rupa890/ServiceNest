import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../services/api';
import LocationSearch from '../components/maps/LocationSearch';
import Card from '../components/ui/Card';
import Skeleton from '../components/ui/Skeleton';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import { FiTool, FiArrowRight, FiStar } from 'react-icons/fi';
import { staggerContainer, staggerItem } from '../animations/stagger';
import { fade } from '../animations/fade';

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
    <motion.div initial="initial" animate="animate" exit="exit" variants={fade}>
      {/* Hero Section */}
      <section style={{ 
        position: 'relative',
        background: 'var(--color-primary)', 
        color: 'white',
        padding: 'var(--spacing-12) var(--spacing-4)',
        textAlign: 'center',
        borderRadius: 'var(--radius-lg)',
        marginBottom: 'var(--spacing-12)',
        overflow: 'hidden'
      }}>
        {/* Floating animated blobs */}
        <motion.div 
          animate={{ x: [0, 20, 0], y: [0, -20, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          style={{ position: 'absolute', top: '-10%', left: '-5%', width: '300px', height: '300px', background: 'var(--color-primary-hover)', borderRadius: '50%', filter: 'blur(60px)', opacity: 0.6, zIndex: 0 }} 
        />
        <motion.div 
          animate={{ x: [0, -30, 0], y: [0, 30, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          style={{ position: 'absolute', bottom: '-20%', right: '-5%', width: '400px', height: '400px', background: 'var(--color-success)', borderRadius: '50%', filter: 'blur(80px)', opacity: 0.3, zIndex: 0 }} 
        />
        
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            style={{ fontSize: '3rem', marginBottom: 'var(--spacing-4)', fontWeight: 'bold' }}>
            Expert Services, Right at Your Doorstep
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
            style={{ fontSize: '1.25rem', marginBottom: 'var(--spacing-8)', opacity: 0.9, maxWidth: '600px', margin: '0 auto' }}>
            Book trusted local professionals for your home needs. From plumbing to cleaning, we've got you covered.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
            style={{ maxWidth: '600px', margin: '0 auto', marginBottom: 'var(--spacing-4)' }}>
            <LocationSearch 
              onLocationSelect={handleLocationSelect} 
              placeholder="Enter your address to find nearby professionals..." 
            />
          </motion.div>
        </div>
      </section>

      <div className="container">
        {/* Service Categories Section */}
        <section className="mb-12" style={{ marginBottom: '4rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-6)' }}>
            <h2 style={{ fontSize: '2rem', fontWeight: 'bold' }}>Explore Services</h2>
            <Button variant="outline" onClick={() => navigate('/providers')}>View All</Button>
          </div>
          
          {loading ? (
            <div className="grid md:grid-cols-3 lg:grid-cols-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))' }}>
              {[1, 2, 3, 4].map(i => <Skeleton key={i} height="180px" />)}
            </div>
          ) : (
            <motion.div 
              variants={staggerContainer} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-50px' }}
              className="grid md:grid-cols-3 lg:grid-cols-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))' }}>
              {services.map(service => (
                <motion.div variants={staggerItem} key={service._id}>
                  <Card 
                    onClick={() => navigate(`/providers?category=${service._id}`)}
                    style={{ padding: 'var(--spacing-6)', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--spacing-4)', height: '100%' }}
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
                </motion.div>
              ))}
            </motion.div>
          )}
        </section>

        {/* Popular Providers Section */}
        <section className="mb-12" style={{ marginBottom: '4rem' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: 'var(--spacing-6)' }}>Top Rated Professionals</h2>
          
          {loading ? (
             <div className="grid md:grid-cols-2 lg:grid-cols-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
               {[1, 2, 3, 4].map(i => <Skeleton key={i} height="140px" />)}
             </div>
          ) : (
            <motion.div 
              variants={staggerContainer} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-50px' }}
              className="grid md:grid-cols-2 lg:grid-cols-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
              {providers.map(provider => (
                <motion.div variants={staggerItem} key={provider._id}>
                  <Card onClick={() => navigate(`/providers/${provider._id}`)} style={{ height: '100%' }}>
                    <div style={{ padding: 'var(--spacing-4)', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-2)', height: '100%' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-4)' }}>
                        <div style={{ 
                          width: '48px', height: '48px', borderRadius: '50%', 
                          backgroundColor: 'var(--color-border)', backgroundImage: `url(${provider.avatar || ''})`, 
                          backgroundSize: 'cover'
                        }} />
                        <div>
                          <h4 style={{ fontWeight: 'bold', fontSize: '1.125rem' }}>{provider.name}</h4>
                          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>{provider.category?.title || 'Professional'}</p>
                        </div>
                      </div>
                      
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: 'var(--spacing-2)' }}>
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
                </motion.div>
              ))}
            </motion.div>
          )}
        </section>
        
        {/* How it Works */}
        <motion.section 
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-50px' }} transition={{ duration: 0.6 }}
          style={{ backgroundColor: 'var(--color-surface)', padding: 'var(--spacing-8)', borderRadius: 'var(--radius-lg)', textAlign: 'center', marginBottom: 'var(--spacing-12)', boxShadow: 'var(--shadow-sm)' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: 'var(--spacing-8)' }}>How Fixora Works</h2>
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
        </motion.section>
      </div>
    </motion.div>
  );
};

export default Home;
