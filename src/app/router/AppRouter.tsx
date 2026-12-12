
import { lazy, Suspense } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router";

import { AppLayout } from "../../components/layout/AppLayout";

import {
  GuestRoute,
  ProtectedRoute,
} from "../../features/auth/components/AuthGuards";

const LoginPage = lazy(() =>
  import("../../features/auth/pages/LoginPage").then((module) => ({
    default: module.LoginPage,
  })),
);

const RegisterPage = lazy(() =>
  import("../../features/auth/pages/RegisterPage").then((module) => ({
    default: module.RegisterPage,
  })),
);

const DashboardPage = lazy(() =>
  import("../../features/dashboard/pages/DashboardPage").then((module) => ({
    default: module.DashboardPage,
  })),
);

const CollectionsPage = lazy(() =>
  import("../../features/collections/pages/CollectionsPage").then((module) => ({
    default: module.CollectionsPage,
  })),
);

const QuestionsPage = lazy(() =>
  import("../../features/questions/pages/QuestionsPage").then((module) => ({
    default: module.QuestionsPage,
  })),
);

const MockSetupPage = lazy(() =>
  import("../../features/mocks/pages/MockSetupPage").then((module) => ({
    default: module.MockSetupPage,
  })),
);

const MockSessionPage = lazy(() =>
  import("../../features/mocks/pages/MockSessionPage").then((module) => ({
    default: module.MockSessionPage,
  })),
);

const MockResultPage = lazy(() =>
  import("../../features/mocks/pages/MockResultPage").then((module) => ({
    default: module.MockResultPage,
  })),
);

const ProgressPage = lazy(() =>
  import("../../features/progress/pages/ProgressPage").then((module) => ({
    default: module.ProgressPage,
  })),
);

function PageLoader() {
  return (
    <div className="flex min-h-96 items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
    </div>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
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
                element={<MockSetupPage />}
              />

              <Route
                path="mocks/:sessionId"
                element={<MockSessionPage />}
              />

              <Route
                path="mocks/:sessionId/result"
                element={<MockResultPage />}
              />

              <Route
                path="progress"
                element={<ProgressPage />}
              />
            </Route>
          </Route>

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
