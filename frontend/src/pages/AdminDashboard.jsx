import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import Skeleton from '../components/ui/Skeleton';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import Button from '../components/ui/Button';
import { FiUsers, FiBriefcase, FiCalendar, FiDollarSign, FiCheck, FiX } from 'react-icons/fi';
import { staggerContainer, staggerItem } from '../animations/stagger';
import { fade } from '../animations/fade';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState([]);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  
  const [providersPage, setProvidersPage] = useState(1);
  const [providersTotalPages, setProvidersTotalPages] = useState(1);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    if (activeTab === 'providers') {
      fetchProviders();
    }
  }, [activeTab, providersPage, search]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, activitiesRes] = await Promise.all([
        api.get('/admin/dashboard-stats'),
        api.get('/admin/activities')
      ]);
      setStats(statsRes.data);
      setActivities(activitiesRes.data.activities || []);
    } catch (err) {
      console.error('Failed to fetch admin dashboard data', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchProviders = async () => {
    try {
      const res = await api.get(`/admin/providers?page=${providersPage}&limit=10&search=${search}`);
      setProviders(res.data.providers || []);
      setProvidersTotalPages(res.data.totalPages || 1);
    } catch (err) {
      console.error('Failed to fetch providers', err);
    }
  };

  const handleApprove = async (id) => {
    try {
      await api.put(`/admin/providers/${id}/approve`);
      setProviders(providers.map(p => p._id === id ? { ...p, status: 'approved' } : p));
    } catch (err) {
      alert('Failed to approve provider');
    }
  };

  const handleReject = async (id) => {
    try {
      await api.put(`/admin/providers/${id}/reject`);
      setProviders(providers.map(p => p._id === id ? { ...p, status: 'rejected' } : p));
    } catch (err) {
      alert('Failed to reject provider');
    }
  };

  if (loading && !stats) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
      <Skeleton width="100%" height="400px" />
    </div>
  );

  return (
    <div className="container" style={{ paddingTop: 'var(--spacing-8)', paddingBottom: 'var(--spacing-12)' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: 'var(--spacing-6)' }}>Admin Dashboard</h1>
      
      {/* Tabs */}
      <div style={{ display: 'flex', gap: '2rem', borderBottom: '1px solid var(--color-border)', marginBottom: 'var(--spacing-8)' }}>
        <button
          onClick={() => setActiveTab('overview')}
          style={{
            padding: '0.75rem 1rem', background: 'none', border: 'none', cursor: 'pointer',
            borderBottom: activeTab === 'overview' ? '2px solid var(--color-primary)' : '2px solid transparent',
            color: activeTab === 'overview' ? 'var(--color-primary)' : 'var(--color-text-muted)',
            fontWeight: activeTab === 'overview' ? 'bold' : 'normal',
            fontSize: '1rem'
          }}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab('providers')}
          style={{
            padding: '0.75rem 1rem', background: 'none', border: 'none', cursor: 'pointer',
            borderBottom: activeTab === 'providers' ? '2px solid var(--color-primary)' : '2px solid transparent',
            color: activeTab === 'providers' ? 'var(--color-primary)' : 'var(--color-text-muted)',
            fontWeight: activeTab === 'providers' ? 'bold' : 'normal',
            fontSize: '1rem'
          }}
        >
          Provider Approvals
        </button>
      </div>

      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Stats Grid */}
          <motion.div variants={staggerContainer} initial="hidden" animate="show" className="grid md:grid-cols-4" style={{ gap: '1.5rem' }}>
            <motion.div variants={staggerItem}><Card>
              <div style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ padding: '1rem', backgroundColor: '#e0f2fe', color: '#0284c7', borderRadius: '50%' }}>
                  <FiUsers size={24} />
                </div>
                <div>
                  <div style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', fontWeight: '500' }}>Total Users</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats?.totalUsers || 0}</div>
                </div>
              </div>
            </Card></motion.div>
            <motion.div variants={staggerItem}><Card>
              <div style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ padding: '1rem', backgroundColor: '#fef3c7', color: '#d97706', borderRadius: '50%' }}>
                  <FiBriefcase size={24} />
                </div>
                <div>
                  <div style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', fontWeight: '500' }}>Total Providers</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats?.totalProviders || 0}</div>
                </div>
              </div>
            </Card></motion.div>
            <motion.div variants={staggerItem}><Card>
              <div style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ padding: '1rem', backgroundColor: '#f3e8ff', color: '#9333ea', borderRadius: '50%' }}>
                  <FiCalendar size={24} />
                </div>
                <div>
                  <div style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', fontWeight: '500' }}>Total Bookings</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats?.totalBookings || 0}</div>
                </div>
              </div>
            </Card></motion.div>
            <motion.div variants={staggerItem}><Card>
              <div style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ padding: '1rem', backgroundColor: '#dcfce7', color: '#16a34a', borderRadius: '50%' }}>
                  <FiDollarSign size={24} />
                </div>
                <div>
                  <div style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', fontWeight: '500' }}>Total Revenue</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>₹{stats?.totalRevenue?.toFixed(2) || '0.00'}</div>
                </div>
              </div>
            </Card></motion.div>
          </motion.div>

          {/* Recent Activities */}
          <motion.div variants={fade} initial="initial" animate="animate">
          <Card>
            <div style={{ padding: '1.5rem' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem' }}>Recent Bookings</h2>
              {activities.length === 0 ? (
                <EmptyState message="No recent activities." />
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                        <th style={{ padding: '0.75rem', fontWeight: 'bold', color: 'var(--color-text-muted)' }}>Date</th>
                        <th style={{ padding: '0.75rem', fontWeight: 'bold', color: 'var(--color-text-muted)' }}>User</th>
                        <th style={{ padding: '0.75rem', fontWeight: 'bold', color: 'var(--color-text-muted)' }}>Provider</th>
                        <th style={{ padding: '0.75rem', fontWeight: 'bold', color: 'var(--color-text-muted)' }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activities.map(activity => (
                        <tr key={activity._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                          <td style={{ padding: '0.75rem' }}>{new Date(activity.createdAt).toLocaleDateString()}</td>
                          <td style={{ padding: '0.75rem' }}>{activity.user?.name || 'N/A'}</td>
                          <td style={{ padding: '0.75rem' }}>{activity.provider?.name || 'N/A'}</td>
                          <td style={{ padding: '0.75rem' }}>
                            <Badge variant={activity.status === 'completed' ? 'success' : activity.status === 'cancelled' ? 'danger' : 'primary'}>
                              {activity.status}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </Card>
          </motion.div>
        </div>
      )}

      {activeTab === 'providers' && (
        <Card>
          <div style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>Provider Management</h2>
              <input 
                type="text" 
                placeholder="Search providers..." 
                value={search}
                onChange={e => { setSearch(e.target.value); setProvidersPage(1); }}
                style={{ padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', width: '300px', maxWidth: '100%' }}
              />
            </div>

            {providers.length === 0 ? (
              <EmptyState message="No providers found." />
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <th style={{ padding: '0.75rem', fontWeight: 'bold', color: 'var(--color-text-muted)' }}>Name</th>
                      <th style={{ padding: '0.75rem', fontWeight: 'bold', color: 'var(--color-text-muted)' }}>Email</th>
                      <th style={{ padding: '0.75rem', fontWeight: 'bold', color: 'var(--color-text-muted)' }}>Category</th>
                      <th style={{ padding: '0.75rem', fontWeight: 'bold', color: 'var(--color-text-muted)' }}>Status</th>
                      <th style={{ padding: '0.75rem', fontWeight: 'bold', color: 'var(--color-text-muted)' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {providers.map(provider => (
                      <tr key={provider._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                        <td style={{ padding: '0.75rem' }}>{provider.name}</td>
                        <td style={{ padding: '0.75rem' }}>{provider.email}</td>
                        <td style={{ padding: '0.75rem' }}>{provider.category}</td>
                        <td style={{ padding: '0.75rem' }}>
                          <Badge variant={provider.status === 'approved' ? 'success' : provider.status === 'pending' ? 'warning' : 'danger'}>
                            {provider.status}
                          </Badge>
                        </td>
                        <td style={{ padding: '0.75rem', display: 'flex', gap: '0.5rem' }}>
                          {provider.status === 'pending' && (
                            <>
                              <Button size="sm" variant="success" onClick={() => handleApprove(provider._id)} title="Approve">
                                <FiCheck />
                              </Button>
                              <Button size="sm" variant="danger" onClick={() => handleReject(provider._id)} title="Reject">
                                <FiX />
                              </Button>
                            </>
                          )}
                          {provider.status === 'approved' && (
                            <Button size="sm" variant="danger" onClick={() => handleReject(provider._id)} title="Revoke">
                              Revoke
                            </Button>
                          )}
                          {provider.status === 'rejected' && (
                            <Button size="sm" variant="success" onClick={() => handleApprove(provider._id)} title="Approve">
                              Re-approve
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            
            {providersTotalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '1.5rem' }}>
                <Button 
                  variant="outline" 
                  disabled={providersPage === 1} 
                  onClick={() => setProvidersPage(prev => prev - 1)}
                >
                  Previous
                </Button>
                <span style={{ display: 'flex', alignItems: 'center' }}>Page {providersPage} of {providersTotalPages}</span>
                <Button 
                  variant="outline" 
                  disabled={providersPage === providersTotalPages} 
                  onClick={() => setProvidersPage(prev => prev + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </div>
        </Card>
      )}

    </div>
  );
};

export default AdminDashboard;
