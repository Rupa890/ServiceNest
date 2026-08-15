import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Home from '../pages/Home';
import Login from '../pages/Login';
import Register from '../pages/Register';
import ProviderLogin from '../pages/ProviderLogin';
import ProviderRegister from '../pages/ProviderRegister';
import NotFound from '../pages/NotFound';
import { ProtectedRoute, GuestRoute } from './ProtectedRoute';
import Providers from '../pages/Providers';
import ProviderProfile from '../pages/ProviderProfile';
import UserDashboard from '../pages/UserDashboard';
import ProviderDashboard from '../pages/ProviderDashboard';

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        
        {/* Public Discovery Routes */}
        <Route path="providers" element={<Providers />} />
        <Route path="providers/:id" element={<ProviderProfile />} />
        
        {/* Guest Only Routes */}
        <Route element={<GuestRoute />}>
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="provider/login" element={<ProviderLogin />} />
          <Route path="provider/register" element={<ProviderRegister />} />
        </Route>

        {/* Protected User Routes */}
        <Route element={<ProtectedRoute allowedRoles={['user']} />}>
          <Route path="dashboard" element={<UserDashboard />} />
        </Route>

        {/* Protected Provider Routes */}
        <Route element={<ProtectedRoute allowedRoles={['provider']} />}>
          <Route path="provider/dashboard" element={<ProviderDashboard />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
