import React, { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Spinner from '../components/ui/Spinner';
import { ProtectedRoute, GuestRoute } from './ProtectedRoute';

// Lazy loaded components for better performance
const Home = lazy(() => import('../pages/Home'));
const Login = lazy(() => import('../pages/Login'));
const Register = lazy(() => import('../pages/Register'));
const ProviderLogin = lazy(() => import('../pages/ProviderLogin'));
const ProviderRegister = lazy(() => import('../pages/ProviderRegister'));
const NotFound = lazy(() => import('../pages/NotFound'));
const Providers = lazy(() => import('../pages/Providers'));
const ProviderProfile = lazy(() => import('../pages/ProviderProfile'));
const UserDashboard = lazy(() => import('../pages/UserDashboard'));
const ProviderDashboard = lazy(() => import('../pages/ProviderDashboard'));
const AdminDashboard = lazy(() => import('../pages/AdminDashboard'));
import { AnimatePresence, motion } from 'framer-motion';
import { pageTransition } from '../animations/pageTransitions';

const PageWrapper = ({ children }) => (
  <motion.div
    initial="initial"
    animate="animate"
    exit="exit"
    variants={pageTransition}
  >
    {children}
  </motion.div>
);

const AppRoutes = () => {
  return (
    <Suspense fallback={<div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}><Spinner size="64px" /></div>}>
      <AnimatePresence mode="wait">
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<PageWrapper><Home /></PageWrapper>} />
            
            {/* Public Discovery Routes */}
            <Route path="providers" element={<PageWrapper><Providers /></PageWrapper>} />
            <Route path="providers/:id" element={<PageWrapper><ProviderProfile /></PageWrapper>} />
          
          {/* Guest Only Routes */}
          <Route element={<GuestRoute />}>
            <Route path="login" element={<PageWrapper><Login /></PageWrapper>} />
            <Route path="register" element={<PageWrapper><Register /></PageWrapper>} />
            <Route path="provider/login" element={<PageWrapper><ProviderLogin /></PageWrapper>} />
            <Route path="provider/register" element={<PageWrapper><ProviderRegister /></PageWrapper>} />
          </Route>

          {/* Protected User Routes */}
          <Route element={<ProtectedRoute allowedRoles={['user']} />}>
            <Route path="dashboard" element={<PageWrapper><UserDashboard /></PageWrapper>} />
          </Route>

          {/* Protected Provider Routes */}
          <Route element={<ProtectedRoute allowedRoles={['provider']} />}>
            <Route path="provider/dashboard" element={<PageWrapper><ProviderDashboard /></PageWrapper>} />
          </Route>

          {/* Protected Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="admin/dashboard" element={<PageWrapper><AdminDashboard /></PageWrapper>} />
          </Route>

          <Route path="*" element={<PageWrapper><NotFound /></PageWrapper>} />
        </Route>
      </Routes>
    </AnimatePresence>
    </Suspense>
  );
};

export default AppRoutes;
