import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { SharedLayout } from "./components/layout/SharedLayout";

// Student Learning Pages
import { DashboardPage } from "./pages/DashboardPage";
import { CourseDetailPage } from "./pages/CourseDetailPage";
import { EnrolledCoursesPage } from "./pages/EnrolledCoursesPage";
import { LessonPlayerPage } from "./pages/LessonPlayerPage";
import { MyQuizzesPage } from "./pages/MyQuizzesPage";
import { TakeQuizPage } from "./pages/TakeQuizPage";
import { MyAssignmentsPage } from "./pages/MyAssignmentsPage";
import { TakeAssignmentPage } from "./pages/TakeAssignmentPage";
import { AchievementsPage } from "./pages/AchievementsPage";
import { NotesReviewsPage } from "./pages/NotesReviewsPage";
import { ActivityPage } from "./pages/ActivityPage";
import { ProfilePage } from "./pages/ProfilePage";
import { SchedulePage } from "./pages/SchedulePage";
import { QuestionDiscussionsPage } from "./pages/QuestionDiscussionsPage";
import { LoginPage } from "./pages/LoginPage.jsx";
import { CertificateVerificationPage } from "./pages/CertificateVerificationPage.jsx";
import { OfficialExamPage } from "./pages/OfficialExamPage.jsx";
import { GrievancePage } from "./pages/GrievancePage.jsx";
import { ResumeBuilderPage } from "./pages/ResumeBuilderPage.jsx";
import { ResumeLivePage } from "./pages/ResumeLivePage.jsx";
import { PortfolioBuilderPage } from "./pages/PortfolioBuilderPage.jsx";
import { PortfolioLivePage } from "./pages/PortfolioLivePage.jsx";
import { SeoToolsPage } from "./pages/SeoToolsPage.jsx";
import { PlacementPage } from "./pages/PlacementPage.jsx";

import { AuthProvider, useAuth } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import { ThemeProvider } from "./context/ThemeContext";

// Root redirect handler: / -> /dashboard if authenticated, /login if not authenticated
const RootRoute = () => {
  const { isAuthenticated } = useAuth();
  return <Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />;
};

// Public login route: redirects to /dashboard if already logged in
const PublicLoginRoute = () => {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  return <LoginPage />;
};

// Protected layout: prevents unauthenticated access and redirects to /login
const ProtectedAppLayout = () => {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <SharedLayout />;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Default root / -> /login if no one logged in, /dashboard if logged in */}
      <Route path="/" element={<RootRoute />} />

      {/* Public Login */}
      <Route path="/login" element={<PublicLoginRoute />} />

      {/* Public Certificate Verification */}
      <Route
        path="/verify-certificate"
        element={<CertificateVerificationPage />}
      />

      {/* Public Standalone Portfolio & Resume Live Previews */}
      <Route path="/portfolio-live" element={<PortfolioLivePage />} />
      <Route path="/portfolio/preview" element={<PortfolioLivePage />} />
      <Route path="/resume-live" element={<ResumeLivePage />} />

      {/* Student App Shell Layout (Protected - requires login) */}
      <Route element={<ProtectedAppLayout />}>
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="courses/:id" element={<CourseDetailPage />} />
        <Route path="enrolled-courses" element={<EnrolledCoursesPage />} />
        <Route path="lesson-player" element={<LessonPlayerPage />} />
        <Route path="my-quizzes" element={<MyQuizzesPage />} />
        <Route path="take-quiz/:id" element={<TakeQuizPage />} />
        <Route path="take-quiz" element={<TakeQuizPage />} />
        <Route path="my-assignments" element={<MyAssignmentsPage />} />
        <Route path="take-assignment/:id" element={<TakeAssignmentPage />} />
        <Route path="take-assignment" element={<TakeAssignmentPage />} />
        <Route path="achievements" element={<AchievementsPage />} />
        <Route path="notes-reviews" element={<NotesReviewsPage />} />
        <Route path="notes" element={<NotesReviewsPage />} />
        <Route path="activity" element={<ActivityPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="forums" element={<QuestionDiscussionsPage />} />
        <Route path="forums/:postId" element={<QuestionDiscussionsPage />} />
        <Route
          path="question-discussions"
          element={<QuestionDiscussionsPage />}
        />
        <Route
          path="question-discussions/:postId"
          element={<QuestionDiscussionsPage />}
        />
        <Route path="schedule" element={<SchedulePage />} />
        <Route
          path="attendance-fees"
          element={<Navigate to="/profile?tab=attendance" replace />}
        />
        <Route path="exam" element={<OfficialExamPage />} />
        <Route path="grievance" element={<GrievancePage />} />
        <Route
          path="course-feedback-form"
          element={<GrievancePage initialTab="course" />}
        />
        <Route
          path="trainer-feedback-form"
          element={<GrievancePage initialTab="trainer" />}
        />
        <Route path="resume-builder" element={<ResumeBuilderPage />} />
        <Route path="portfolio-builder" element={<PortfolioBuilderPage />} />
        <Route path="placement" element={<PlacementPage />} />
        <Route path="placements" element={<PlacementPage />} />
        <Route path="seo-tools" element={<SeoToolsPage />} />
        <Route path="seo-tool" element={<Navigate to="/seo-tools" replace />} />
      </Route>

      {/* Wildcard: redirects to RootRoute */}
      <Route path="*" element={<RootRoute />} />
    </Routes>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
