import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LandingPage from './LandingPage';
import Login from './Login';
import FamilyAuth from './FamilyAuth';
import Hub from './Hub';
import AdminDashboard from './AdminDashboard';
import TablePage from './TablePage';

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

        {/* Isolated TABLE Podcast Network */}
        <Route path="/table" element={<TablePage />} />
        <Route path="/table-beta" element={<TablePage />} />
      </Routes>
    </BrowserRouter>
  );
}
