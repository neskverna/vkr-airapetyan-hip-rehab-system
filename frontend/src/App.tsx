import type { ReactNode } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./store/auth";
import { useMe } from "./api/hooks";
import { AppLayout } from "./layouts/AppLayout";
import { Spinner, ErrorBanner } from "./components/Feedback";
import { LoginPage } from "./pages/LoginPage";
import { OnboardingPage } from "./pages/OnboardingPage";
import { DashboardPage } from "./pages/DashboardPage";
import { LibraryPage } from "./pages/LibraryPage";
import { RoadmapPage } from "./pages/RoadmapPage";
import { CaregiverPage } from "./pages/CaregiverPage";
import { ChecklistPage } from "./pages/ChecklistPage";
import { ProfilePage } from "./pages/ProfilePage";
import { NotFoundPage } from "./pages/NotFoundPage";

// Пускает только вошедших; без заполненной анкеты отправляет на неё
function RequireAuth({ children, needProfile = true }: { children: ReactNode; needProfile?: boolean }) {
  const token = useAuth((s) => s.token);
  const { data: me, isLoading, error, refetch } = useMe();
  const location = useLocation();

  if (!token) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (isLoading) return <div className="min-h-dvh grid place-items-center"><Spinner /></div>;
  if (error || !me)
    return (
      <div className="min-h-dvh grid place-items-center p-6">
        <div className="max-w-lg w-full"><ErrorBanner message={error?.message ?? "Не удалось загрузить данные"} onRetry={() => refetch()} /></div>
      </div>
    );
  if (needProfile && !me.has_profile) return <Navigate to="/onboarding" replace />;
  return <>{children}</>;
}

export default function App() {
  const token = useAuth((s) => s.token);
  return (
    <Routes>
      <Route path="/login" element={token ? <Navigate to="/" replace /> : <LoginPage />} />
      <Route path="/onboarding" element={<RequireAuth needProfile={false}><OnboardingPage /></RequireAuth>} />
      <Route element={<RequireAuth><AppLayout /></RequireAuth>}>
        <Route index element={<DashboardPage />} />
        <Route path="roadmap" element={<RoadmapPage />} />
        <Route path="exercises" element={<ChecklistPage kind="rehab" />} />
        <Route path="home-prep" element={<ChecklistPage kind="prep" />} />
        <Route path="library" element={<LibraryPage />} />
        <Route path="caregiver" element={<CaregiverPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
