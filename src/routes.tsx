import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Services from './pages/Services';
import Wallet from './pages/Wallet';
import Airtime from './pages/Airtime';
import Data from './pages/Data';
import Electricity from './pages/Electricity';
import CableTV from './pages/CableTV';
import Betting from './pages/Betting';
import ExamPins from './pages/ExamPins';
import Transactions from './pages/Transactions';
import TransactionSuccess from './pages/TransactionSuccess';
import Admin from './pages/Admin';
import APIAccess from './pages/APIAccess';
import APIDocs from './pages/APIDocs';
import Settings from './pages/Settings';
import ProfileSettings from './pages/settings/Profile';
import PasswordSettings from './pages/settings/Password';
import PINSettings from './pages/settings/PIN';
import PricingSettings from './pages/settings/Pricing';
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
    name: 'Services',
    path: '/services',
    element: <Services />,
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
    name: 'Electricity',
    path: '/electricity',
    element: <Electricity />,
    visible: true
  },
  {
    name: 'Cable TV',
    path: '/cable-tv',
    element: <CableTV />,
    visible: true
  },
  {
    name: 'Betting',
    path: '/betting',
    element: <Betting />,
    visible: true
  },
  {
    name: 'Exam Pins',
    path: '/exam-pins',
    element: <ExamPins />,
    visible: true
  },
  {
    name: 'Transactions',
    path: '/transactions',
    element: <Transactions />,
    visible: true
  },
  {
    name: 'Transaction Success',
    path: '/success/:id',
    element: <TransactionSuccess />,
    visible: false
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
    name: 'Profile Settings',
    path: '/settings/profile',
    element: <ProfileSettings />,
    visible: false
  },
  {
    name: 'Password Settings',
    path: '/settings/password',
    element: <PasswordSettings />,
    visible: false
  },
  {
    name: 'PIN Settings',
    path: '/settings/pin',
    element: <PINSettings />,
    visible: false
  },
  {
    name: 'Pricing Settings',
    path: '/settings/pricing',
    element: <PricingSettings />,
    visible: false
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