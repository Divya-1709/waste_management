import React, { useState, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./Home";
import UserLogin from "./pages/UserLogin.jsx";
import AdminLogin from "./pages/AdminLogin";
import UserDashboard from "./pages/UserDashboard";
import AdminDashboard from "./pages/Admin/AdminDashboard";
import BusinessAdminDashboard from "./pages/BusinessAdminDashboard.jsx"; // Import the new dashboard
import BusinessUserDashboard from "./pages/BusinessUserDashboard.jsx"; // Import the business user dashboard
import Dashboard from "./pages/Dashboard";
import AdminAssignment from "./pages/AdminAssignment";
import ProjectOverview from "./pages/ProjectOverview";
import Account from "./pages/Account";
import TrackStatus from "./pages/TrackStatus.jsx";
import AuthSuccess from "./pages/AuthSuccess";

function App() {
  return (
    <Router>
      <Suspense fallback="Loading...">
        <div className="App">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/user-login" element={<UserLogin />} />
            <Route path="/admin-login" element={<AdminLogin />} />
            <Route path="/business-dashboard" element={<BusinessAdminDashboard />} />
            <Route path="/business-user-dashboard" element={<BusinessUserDashboard />} />
            <Route path="/business-user-dashboard-test" element={<BusinessUserDashboard />} />
            <Route path="/user-dashboard" element={<UserDashboard />} />
            <Route path="/admin-dashboard" element={<AdminDashboard />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/admin-assignment" element={<AdminAssignment />} />
            <Route path="/project-overview" element={<ProjectOverview />} />
            <Route path="/account" element={<Account />} />
            <Route path="/auth-success" element={<AuthSuccess />} />
            <Route path="/track-status" element={<TrackStatus />} />
          </Routes>
        </div>
      </Suspense>
    </Router>
  );
}

export default App;
