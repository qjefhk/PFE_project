import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';

import AuthPage from '../pages/AuthPage';
import HomePage from '../pages/HomePage';
import AiAssistant from '../pages/AiAssistant';
import ConseilsPage from '../pages/ConseilsPage';

import StudentHome from '../etudiant/EtudiantHome';
import UniversitiesPage from '../etudiant/UniversitiesPage';
import CVTemplatesPageEt from '../etudiant/CVTemplatesPage';
import EtudiantNotifications from '../etudiant/etudiantNotifications';
import StudentProfile from '../etudiant/ProfilePage';


import ChercheurHome from '../chercheur/ChercheurHome';
import CVTemplatesPageCh from '../chercheur/CVTemplatesPageCh';
import OffersPage from '../chercheur/OffersPage';
import MesCandidatures from '../chercheur/MesCandidatures';
import ChercheurNotifications from '../chercheur/chercheurNotifications';
import ChercheurProfile from '../chercheur/ProfilePage';

import RecruteurHome from '../recruteur/RecruteurHome';
import PostOfferPage from '../recruteur/PostOfferPage';
import MyOffersPage from '../recruteur/MyOffersPage';
import CandidatesPage from '../recruteur/CandidatesPage';
import RecruteurNotifications from '../recruteur/recruteurNotifications';
import RecruteurProfile from '../recruteur/ProfilePage';

import AdminHome from '../admin/AdminHome';
import AdminUniversitiesPage from '../admin/AdminUniversitiesPage';
import AdminUsersPage from '../admin/AdminUsersPage';
import AdminContentPage from '../admin/AdminContentPage';
import AdminNotifications from '../admin/AdminNotifications';
import AdminGuard from '../admin/AdminGuard';
import ProtectedRoute from '../components/ProtectedRoute';
import AdminAuth from '../admin/AdminAuth';
import AdminRegister from '../admin/AdminRegister';
import Layout from '../components/Layout';


const PageWrapper = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    transition={{ duration: 0.3, ease: 'easeOut' }}
  >
    {children}
  </motion.div>
);

const AppRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>

        {/* Public routes (no layout/nav) */}
        <Route path="/" element={<PageWrapper><HomePage /></PageWrapper>} />
        <Route path="/login" element={<PageWrapper><AuthPage /></PageWrapper>} />
        <Route path="/admin/login" element={<PageWrapper><AdminAuth /></PageWrapper>} />
        <Route path="/admin/register" element={<PageWrapper><AdminRegister /></PageWrapper>} />

        {/* Authenticated routes — wrapped in Layout (shows Navigation) */}
        <Route element={<Layout />}>

          {/* Shared/general */}
          <Route path="/ai-assistant" element={<PageWrapper><ProtectedRoute roles={['etudiant', 'chercheur', 'recruteur']}><AiAssistant /></ProtectedRoute></PageWrapper>} />
          <Route path="/conseils" element={<PageWrapper><ProtectedRoute roles={['etudiant', 'chercheur', 'recruteur']}><ConseilsPage /></ProtectedRoute></PageWrapper>} />

          {/* Etudiant routes */}
          <Route path="/etudiant/home" element={<PageWrapper><ProtectedRoute roles={['etudiant']}><StudentHome /></ProtectedRoute></PageWrapper>} />
          <Route path="/etudiant/universities" element={<PageWrapper><ProtectedRoute roles={['etudiant']}><UniversitiesPage /></ProtectedRoute></PageWrapper>} />
          <Route path="/etudiant/cv-templates" element={<PageWrapper><ProtectedRoute roles={['etudiant']}><CVTemplatesPageEt /></ProtectedRoute></PageWrapper>} />
          <Route path="/etudiant/notifications" element={<PageWrapper><ProtectedRoute roles={['etudiant']}><EtudiantNotifications /></ProtectedRoute></PageWrapper>} />
          <Route path="/etudiant/profile" element={<PageWrapper><ProtectedRoute roles={['etudiant']}><StudentProfile /></ProtectedRoute></PageWrapper>} />

          {/* Chercheur routes */}
          <Route path="/chercheur/home" element={<PageWrapper><ProtectedRoute roles={['chercheur']}><ChercheurHome /></ProtectedRoute></PageWrapper>} />
          <Route path="/chercheur/offers" element={<PageWrapper><ProtectedRoute roles={['chercheur']}><OffersPage /></ProtectedRoute></PageWrapper>} />
          <Route path="/chercheur/cv-templates" element={<PageWrapper><ProtectedRoute roles={['chercheur']}><CVTemplatesPageCh /></ProtectedRoute></PageWrapper>} />
          <Route path="/chercheur/candidatures" element={<PageWrapper><ProtectedRoute roles={['chercheur']}><MesCandidatures /></ProtectedRoute></PageWrapper>} />
          <Route path="/chercheur/notifications" element={<PageWrapper><ProtectedRoute roles={['chercheur']}><ChercheurNotifications /></ProtectedRoute></PageWrapper>} />
          <Route path="/chercheur/profile" element={<PageWrapper><ProtectedRoute roles={['chercheur']}><ChercheurProfile /></ProtectedRoute></PageWrapper>} />

          {/* Recruteur routes */}
          <Route path="/recruteur/home" element={<PageWrapper><ProtectedRoute roles={['recruteur']}><RecruteurHome /></ProtectedRoute></PageWrapper>} />
          <Route path="/recruteur/post-offer" element={<PageWrapper><ProtectedRoute roles={['recruteur']}><PostOfferPage /></ProtectedRoute></PageWrapper>} />
          <Route path="/recruteur/my-offers" element={<PageWrapper><ProtectedRoute roles={['recruteur']}><MyOffersPage /></ProtectedRoute></PageWrapper>} />
          <Route path="/recruteur/candidates" element={<PageWrapper><ProtectedRoute roles={['recruteur']}><CandidatesPage /></ProtectedRoute></PageWrapper>} />
          <Route path="/recruteur/notifications" element={<PageWrapper><ProtectedRoute roles={['recruteur']}><RecruteurNotifications /></ProtectedRoute></PageWrapper>} />
          <Route path="/recruteur/profile" element={<PageWrapper><ProtectedRoute roles={['recruteur']}><RecruteurProfile /></ProtectedRoute></PageWrapper>} />

          {/* Admin routes */}
          <Route path="/admin/home" element={<PageWrapper><AdminGuard><AdminHome /></AdminGuard></PageWrapper>} />
          <Route path="/admin/users" element={<PageWrapper><AdminGuard><AdminUsersPage /></AdminGuard></PageWrapper>} />
          <Route path="/admin/universities" element={<PageWrapper><AdminGuard><AdminUniversitiesPage /></AdminGuard></PageWrapper>} />
          <Route path="/admin/content" element={<PageWrapper><AdminGuard><AdminContentPage /></AdminGuard></PageWrapper>} />
          <Route path="/admin/notifications" element={<PageWrapper><AdminGuard><AdminNotifications /></AdminGuard></PageWrapper>} />

        </Route>

        {/* Catch-all → redirect to login */}
        <Route path="*" element={<Navigate to="/login" />} />

      </Routes>
    </AnimatePresence>
  );
};

export default AppRoutes;