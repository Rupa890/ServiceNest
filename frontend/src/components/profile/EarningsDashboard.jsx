import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Spinner from '../ui/Spinner';
import Card from '../ui/Card';
import { FiDollarSign, FiBriefcase, FiTrendingUp } from 'react-icons/fi';

const EarningsDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEarnings = async () => {
      try {
        const res = await api.get('/providers/my/earnings');
        if (res.data.success) {
          setData(res.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch earnings', err);
      } finally {
        setLoading(false);
      }
    };
    fetchEarnings();
  }, []);

  if (loading) return <Spinner size="48px" />;
  if (!data) return <div>Failed to load earnings data.</div>;

  const currentMonth = new Date().toISOString().slice(0, 7);
  const currentMonthEarnings = data.monthly?.[currentMonth] || 0;

  // For the chart
  const months = Object.keys(data.monthly || {}).sort();
  const maxEarning = Math.max(...Object.values(data.monthly || {}), 1); // Avoid division by zero

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Summary Cards */}
      <div className="grid md:grid-cols-3" style={{ gap: '1.5rem' }}>
        <Card>
          <div style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '1rem', backgroundColor: '#dcfce7', color: '#16a34a', borderRadius: '50%' }}>
              <FiDollarSign size={24} />
            </div>
            <div>
              <div style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', fontWeight: '500' }}>Total Earnings</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>₹{data.total?.toFixed(2) || '0.00'}</div>
            </div>
          </div>
        </Card>
        
        <Card>
          <div style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '1rem', backgroundColor: '#e0f2fe', color: '#0284c7', borderRadius: '50%' }}>
              <FiTrendingUp size={24} />
            </div>
            <div>
              <div style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', fontWeight: '500' }}>This Month</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>₹{currentMonthEarnings.toFixed(2)}</div>
            </div>
          </div>
        </Card>

        <Card>
          <div style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '1rem', backgroundColor: '#f3f4f6', color: '#4b5563', borderRadius: '50%' }}>
              <FiBriefcase size={24} />
            </div>
            <div>
              <div style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', fontWeight: '500' }}>Completed Jobs</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{data.completedJobs || 0}</div>
            </div>
          </div>
        </Card>
      </div>

      {/* Chart */}
      <Card>
        <div style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>Earnings History</h3>
          
          {months.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>No earnings history available yet.</div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'flex-end', height: '200px', gap: '1rem', paddingTop: '1rem' }}>
              {months.map(month => {
                const amount = data.monthly[month];
                const heightPercent = (amount / maxEarning) * 100;
                const formattedMonth = new Date(month + '-01').toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
                
                return (
                  <div key={month} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>₹{amount.toFixed(0)}</div>
                    <div style={{ 
                      width: '100%', 
                      maxWidth: '40px', 
                      height: `${heightPercent}%`, 
                      backgroundColor: 'var(--color-primary)', 
                      borderRadius: '4px 4px 0 0',
                      transition: 'height 0.3s ease'
                    }} />
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>{formattedMonth}</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Card>
      
    </div>
  );
};

export default EarningsDashboard;
