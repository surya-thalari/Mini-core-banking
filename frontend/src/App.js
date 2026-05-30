import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Accounts from './pages/Accounts';
import CreateAccount from './pages/CreateAccount';
import Deposit from './pages/Deposit';
import Withdraw from './pages/Withdraw';
import Transfer from './pages/Transfer';
import Transactions from './pages/Transactions';
import Notifications from './pages/Notifications';
import AllAccounts from './pages/admin/AllAccounts';
import AllTransactions from './pages/admin/AllTransactions';

function AppLayout({ children }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <Navbar />
        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected routes */}
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <AppLayout><Dashboard /></AppLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/accounts"
            element={
              <PrivateRoute roles={['CUSTOMER', 'STAFF', 'ADMIN']}>
                <AppLayout><Accounts /></AppLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/accounts/new"
            element={
              <PrivateRoute roles={['CUSTOMER', 'STAFF', 'ADMIN']}>
                <AppLayout><CreateAccount /></AppLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/deposit"
            element={
              <PrivateRoute roles={['CUSTOMER', 'STAFF', 'ADMIN']}>
                <AppLayout><Deposit /></AppLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/withdraw"
            element={
              <PrivateRoute roles={['CUSTOMER', 'STAFF', 'ADMIN']}>
                <AppLayout><Withdraw /></AppLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/transfer"
            element={
              <PrivateRoute roles={['CUSTOMER', 'STAFF', 'ADMIN']}>
                <AppLayout><Transfer /></AppLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/transactions"
            element={
              <PrivateRoute>
                <AppLayout><Transactions /></AppLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <PrivateRoute>
                <AppLayout><Notifications /></AppLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/accounts"
            element={
              <PrivateRoute roles={['ADMIN']}>
                <AppLayout><AllAccounts /></AppLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/transactions"
            element={
              <PrivateRoute roles={['ADMIN']}>
                <AppLayout><AllTransactions /></AppLayout>
              </PrivateRoute>
            }
          />

          {/* Default redirect */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
