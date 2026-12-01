import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Home from './pages/Home';
import Register from './pages/Register';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import SmartCropAdvisorPage from './pages/SmartCropAdvisorPage';
import WeatherCard from './pages/WeatherCard';
import MarketPriceFinder from './pages/MarketPriceFinder';
import DiseaseDetector from './pages/DiseaseDetector';
import GovernmentSchemes from './pages/GovernmentSchemes';
import SchemeDetails from './pages/SchemeDetails';

import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';
import AdminSchemes from './pages/AdminSchemes';
import AdminMandiUpload from './pages/AdminMandiUpload';
import AdminProtectedRoute from './components/AdminProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public & Farmer Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/smart-crop-advisor" element={<SmartCropAdvisorPage />} />
          <Route path="/weather" element={<WeatherCard />} />
          <Route path="/weathercard" element={<WeatherCard />} />
          <Route path="/mandi-prices" element={<MarketPriceFinder />} />
          <Route path="/mandi-tracker" element={<MarketPriceFinder />} />
          <Route path="/market-finder" element={<MarketPriceFinder />} />
          <Route path="/disease-detector" element={<DiseaseDetector />} />
          <Route path="/government-schemes" element={<GovernmentSchemes />} />
          <Route path="/government-schemes/:schemeId" element={<SchemeDetails />} />
          
          {/* Standalone Unlinked Admin Login */}
          <Route path="/admin/login" element={<AdminLogin />} />

          {/* Protected Admin Area (role = "admin" ONLY) */}
          <Route element={<AdminProtectedRoute />}>
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/schemes" element={<AdminSchemes />} />
            <Route path="/admin/content" element={<AdminSchemes />} />
            <Route path="/admin/mandi-upload" element={<AdminMandiUpload />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;