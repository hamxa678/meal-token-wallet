import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate, useLocation } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BottomNav } from "@/components/BottomNav";
import { RestaurantBottomNav } from "@/components/RestaurantBottomNav";
import Dashboard from "./pages/Dashboard";
import Restaurants from "./pages/Restaurants";
import RestaurantDetail from "./pages/RestaurantDetail";
import WalletPage from "./pages/WalletPage";
import History from "./pages/History";
import GiftPage from "./pages/GiftPage";
import CardSwapPage from "./pages/CardSwapPage";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import NotFound from "./pages/NotFound";
import RestaurantDashboard from "./pages/restaurant/RestaurantDashboard";
import MenuManagement from "./pages/restaurant/MenuManagement";
import OrderManagement from "./pages/restaurant/OrderManagement";
import TokenRedemptionPage from "./pages/restaurant/TokenRedemptionPage";
import CardRequests from "./pages/restaurant/CardRequests";
import StudentReports from "./pages/restaurant/StudentReports";
import StudentCardsList from "./pages/restaurant/StudentCardsList";
import StudentDetailPage from "./pages/restaurant/StudentDetailPage";
import SubscriptionPage from "./pages/restaurant/SubscriptionPage";

const queryClient = new QueryClient();

function RequireStudentAuth({ children }: { children: React.ReactNode }) {
  const loggedIn = localStorage.getItem("stu_logged_in") === "true";
  const location = useLocation();
  if (!loggedIn) return <Navigate to="/login" state={{ from: location }} replace />;
  return <>{children}</>;
}

function RequireRestaurantAuth({ children }: { children: React.ReactNode }) {
  const loggedIn = localStorage.getItem("rest_logged_in") === "true";
  const location = useLocation();
  if (!loggedIn) return <Navigate to="/login" state={{ from: location }} replace />;
  return <>{children}</>;
}

function AuthLayout({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto max-w-lg">{children}</div>;
}

function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-lg">
      {children}
      <BottomNav />
    </div>
  );
}

function RestaurantLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-lg">
      {children}
      <RestaurantBottomNav />
    </div>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Auth routes */}
          <Route path="/login" element={<AuthLayout><Login /></AuthLayout>} />
          <Route path="/signup" element={<AuthLayout><Signup /></AuthLayout>} />

          {/* Student routes */}
          <Route path="/" element={<RequireStudentAuth><StudentLayout><Dashboard /></StudentLayout></RequireStudentAuth>} />
          <Route path="/restaurants" element={<RequireStudentAuth><StudentLayout><Restaurants /></StudentLayout></RequireStudentAuth>} />
          <Route path="/restaurants/:id" element={<RequireStudentAuth><StudentLayout><RestaurantDetail /></StudentLayout></RequireStudentAuth>} />
          <Route path="/wallet" element={<RequireStudentAuth><StudentLayout><WalletPage /></StudentLayout></RequireStudentAuth>} />
          <Route path="/history" element={<RequireStudentAuth><StudentLayout><History /></StudentLayout></RequireStudentAuth>} />
          <Route path="/gift" element={<RequireStudentAuth><StudentLayout><GiftPage /></StudentLayout></RequireStudentAuth>} />
          <Route path="/card-swap" element={<RequireStudentAuth><StudentLayout><CardSwapPage /></StudentLayout></RequireStudentAuth>} />

          {/* Restaurant routes */}
          <Route path="/r/dashboard" element={<RequireRestaurantAuth><RestaurantLayout><RestaurantDashboard /></RestaurantLayout></RequireRestaurantAuth>} />
          <Route path="/r/menu" element={<RequireRestaurantAuth><RestaurantLayout><MenuManagement /></RestaurantLayout></RequireRestaurantAuth>} />
          <Route path="/r/orders" element={<RequireRestaurantAuth><RestaurantLayout><OrderManagement /></RestaurantLayout></RequireRestaurantAuth>} />
          <Route path="/r/tokens" element={<RequireRestaurantAuth><RestaurantLayout><TokenRedemptionPage /></RestaurantLayout></RequireRestaurantAuth>} />
          <Route path="/r/cards" element={<RequireRestaurantAuth><RestaurantLayout><CardRequests /></RestaurantLayout></RequireRestaurantAuth>} />
          <Route path="/r/reports" element={<RequireRestaurantAuth><RestaurantLayout><StudentReports /></RestaurantLayout></RequireRestaurantAuth>} />
          <Route path="/r/students" element={<RequireRestaurantAuth><RestaurantLayout><StudentCardsList /></RestaurantLayout></RequireRestaurantAuth>} />
          <Route path="/r/students/:studentId" element={<RequireRestaurantAuth><RestaurantLayout><StudentDetailPage /></RestaurantLayout></RequireRestaurantAuth>} />
          <Route path="/r/subscription" element={<RequireRestaurantAuth><RestaurantLayout><SubscriptionPage /></RestaurantLayout></RequireRestaurantAuth>} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
