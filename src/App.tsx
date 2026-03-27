import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate, useLocation } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BottomNav } from "@/components/BottomNav";
import { RestaurantBottomNav } from "@/components/RestaurantBottomNav";
import { AdminSidebar } from "@/components/AdminSidebar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import Dashboard from "./pages/Dashboard";
import Restaurants from "./pages/Restaurants";
import RestaurantDetail from "./pages/RestaurantDetail";
import WalletPage from "./pages/WalletPage";
import History from "./pages/History";
import GiftPage from "./pages/GiftPage";
import CardSwapPage from "./pages/CardSwapPage";
import WelfareRedemptionPage from "./pages/WelfareRedemptionPage";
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
import WelfareRequestsPage from "./pages/restaurant/WelfareRequestsPage";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminRestaurants from "./pages/admin/AdminRestaurants";
import AdminStudents from "./pages/admin/AdminStudents";
import AdminTransactions from "./pages/admin/AdminTransactions";
import AdminCoupons from "./pages/admin/AdminCoupons";
import AdminSettings from "./pages/admin/AdminSettings";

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

function RequireAdminAuth({ children }: { children: React.ReactNode }) {
  const loggedIn = localStorage.getItem("admin_logged_in") === "true";
  if (!loggedIn) return <Navigate to="/admin/login" replace />;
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

function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AdminSidebar />
        <div className="flex-1 flex flex-col">
          <header className="h-12 flex items-center border-b border-border bg-card">
            <SidebarTrigger className="ml-2" />
          </header>
          <main className="flex-1 overflow-auto">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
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
          <Route path="/welfare" element={<RequireStudentAuth><StudentLayout><WelfareRedemptionPage /></StudentLayout></RequireStudentAuth>} />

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
          <Route path="/r/welfare" element={<RequireRestaurantAuth><RestaurantLayout><WelfareRequestsPage /></RestaurantLayout></RequireRestaurantAuth>} />

          {/* Admin routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<RequireAdminAuth><AdminLayout><AdminDashboard /></AdminLayout></RequireAdminAuth>} />
          <Route path="/admin/restaurants" element={<RequireAdminAuth><AdminLayout><AdminRestaurants /></AdminLayout></RequireAdminAuth>} />
          <Route path="/admin/students" element={<RequireAdminAuth><AdminLayout><AdminStudents /></AdminLayout></RequireAdminAuth>} />
          <Route path="/admin/transactions" element={<RequireAdminAuth><AdminLayout><AdminTransactions /></AdminLayout></RequireAdminAuth>} />
          <Route path="/admin/coupons" element={<RequireAdminAuth><AdminLayout><AdminCoupons /></AdminLayout></RequireAdminAuth>} />
          <Route path="/admin/settings" element={<RequireAdminAuth><AdminLayout><AdminSettings /></AdminLayout></RequireAdminAuth>} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
