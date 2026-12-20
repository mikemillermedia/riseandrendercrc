import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LandingPage from './LandingPage';
import Login from './Login';
import FamilyAuth from './FamilyAuth';
import Hub from './Hub';
import AdminDashboard from './AdminDashboard';
import TableApp from './TableApp';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/family" element={<FamilyAuth />} />
        <Route path="/hub" element={<Hub />} />

        {/* Hidden Admin Route */}
        <Route path="/admin" element={<AdminDashboard />} />

        {/* Isolated TABLE 24 Podcast Network */}
        <Route path="/table24" element={<TableApp />} />
        <Route path="/table" element={<TableApp />} />
        <Route path="/table-beta" element={<TableApp />} />
      </Routes>
    </BrowserRouter>
  );
}
