import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Wallet from './pages/Wallet';
import Airtime from './pages/Airtime';
import Data from './pages/Data';
import Transactions from './pages/Transactions';
import Admin from './pages/Admin';
import APIAccess from './pages/APIAccess';
import APIDocs from './pages/APIDocs';
import Settings from './pages/Settings';
import type { ReactNode } from 'react';

interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
}

const routes: RouteConfig[] = [
  {
    name: 'Dashboard',
    path: '/',
    element: <Dashboard />,
    visible: true
  },
  {
    name: 'Wallet',
    path: '/wallet',
    element: <Wallet />,
    visible: true
  },
  {
    name: 'Airtime',
    path: '/airtime',
    element: <Airtime />,
    visible: true
  },
  {
    name: 'Data',
    path: '/data',
    element: <Data />,
    visible: true
  },
  {
    name: 'Transactions',
    path: '/transactions',
    element: <Transactions />,
    visible: true
  },
  {
    name: 'API Access',
    path: '/api-access',
    element: <APIAccess />,
    visible: true
  },
  {
    name: 'Settings',
    path: '/settings',
    element: <Settings />,
    visible: true
  },
  {
    name: 'Admin',
    path: '/admin',
    element: <Admin />,
    visible: false
  },
  {
    name: 'Login',
    path: '/login',
    element: <Login />,
    visible: false
  },
  {
    name: 'API Docs',
    path: '/api/docs',
    element: <APIDocs />,
    visible: false
  }
];

export default routes;