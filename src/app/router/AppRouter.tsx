
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router";

import { AppLayout } from "../../components/layout/AppLayout";
import { FeaturePlaceholder } from "../../components/layout/FeaturePlaceholder";

import { LoginPage } from "../../features/auth/pages/LoginPage";
import { RegisterPage } from "../../features/auth/pages/RegisterPage";

import {
  GuestRoute,
  ProtectedRoute,
} from "../../features/auth/components/AuthGuards";

import { DashboardPage } from "../../features/dashboard/pages/DashboardPage";
import { CollectionsPage } from "../../features/collections/pages/CollectionsPage";
import { QuestionsPage } from "../../features/questions/pages/QuestionsPage";

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<DashboardPage />} />

            <Route
              path="collections"
              element={<CollectionsPage />}
            />

            <Route
              path="questions"
              element={<QuestionsPage />}
            />

            <Route
              path="mocks"
              element={
                <FeaturePlaceholder
                  title="Mock Interviews"
                  description="Configure and practice timed coding interview sessions."
                />
              }
            />

            <Route
              path="progress"
              element={
                <FeaturePlaceholder
                  title="Progress Analytics"
                  description="Understand your progress across collections and topics."
                />
              }
            />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
