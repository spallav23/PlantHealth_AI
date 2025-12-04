import { createBrowserRouter } from 'react-router-dom';

// Layouts
import RootLayout from '../layouts/RootLayout';
import ProtectedRoute from '../layouts/ProtectedRoute';

// Pages
import LandingPage from '../pages/LandingPage/LandingPage';
import LoginPage from '../pages/LoginPage/LoginPage';
import SignupPage from '../pages/SignupPage/SignupPage';
import ProfilePage from '../pages/ProfilePage/ProfilePage';
import HistoryPage from '../pages/HistoryPage/HistoryPage';
import AnalysisPage from '../pages/AnalysisPage/AnalysisPage';
import AdminDashboard from '../pages/AdminDashboard/AdminDashboard';

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout/>,
    children: [
      { index: true,path:'/', element: <LandingPage /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'signup', element: <SignupPage /> },

      {
        element: <ProtectedRoute />,
        children: [
          { path: 'profile', element: <ProfilePage /> },
          { path: 'history', element: <HistoryPage /> },
          { path: 'analyze', element: <AnalysisPage /> },
          { path: 'admin', element: <AdminDashboard /> },
        ],
      },
    ],
  },
]);

export default router;
