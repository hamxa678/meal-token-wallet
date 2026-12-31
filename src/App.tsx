import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate, useLocation } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BottomNav } from "@/components/BottomNav";
import { RestaurantBottomNav } from "@/components/RestaurantBottomNav";
import { AdminSidebar } from "@/components/AdminSidebar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { IncomingInvites } from "@/components/IncomingInvites";
import { AuthProvider, useAuth, type Role } from "@/hooks/useAuth";
import { useRestaurantAccess } from "@/hooks/useData";
import { useLiveUpdates } from "@/hooks/useLiveUpdates";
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

const home: Record<Role, string> = { student: "/", restaurant: "/r/dashboard", admin: "/admin/dashboard" };

function RequireRole({ role, children }: { role: Role; children: React.ReactNode }) {
  const { session, loading, failed, roles, student, restaurant, signOut } = useAuth();
  const location = useLocation();
  const loginPath = role === "admin" ? "/admin/login" : "/login";

  if (loading) return <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">Loading…</div>;
  if (!session) return <Navigate to={loginPath} state={{ from: location }} replace />;

  const status = role === "student" ? student?.status : role === "restaurant" ? restaurant?.status : "active";
  const allowed = roles.includes(role);
  if (allowed && status === "active") return <>{children}</>;

  const other = roles.find((r) => r !== role);
  if (!failed && !allowed && other) return <Navigate to={home[other]} replace />;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-sm text-muted-foreground">
        {failed
          ? "We couldn't load your account. Check your connection and reload."
          : !allowed
            ? "This account doesn't have access to this area."
            : `Your account is ${status}. Please contact the platform admin.`}
      </p>
      <button onClick={signOut} className="rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">Log out</button>
    </div>
  );
}

function AuthLayout({ children }: { children: React.ReactNode }) {
  return <div className="auth-shell mx-auto w-full max-w-lg md:my-10 md:rounded-3xl md:border md:border-border md:bg-card md:shadow-sm">{children}</div>;
}

function StudentLayout({ children }: { children: React.ReactNode }) {
  useLiveUpdates("student");
  return (
    <div className="workspace mx-auto w-full max-w-6xl">
      <BottomNav />
      <IncomingInvites />
      {children}
    </div>
  );
}

function RestaurantLayout({ children }: { children: React.ReactNode }) {
  useLiveUpdates("restaurant");
  const access = useRestaurantAccess();
  const location = useLocation();
  const needsSubscription = ["/r/menu", "/r/tokens", "/r/cards", "/r/welfare"].includes(location.pathname);
  if (!access.isPending && access.data === false && needsSubscription) return <Navigate to="/r/subscription" replace />;
  return (
    <div className="workspace mx-auto w-full max-w-6xl">
      <RestaurantBottomNav />
      {children}
    </div>
  );
}

function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AdminSidebar />
        <div className="min-w-0 flex-1 flex flex-col">
          <header className="h-12 flex items-center border-b border-border bg-card">
            <SidebarTrigger className="ml-2" />
          </header>
          <main className="admin-main min-w-0 flex-1">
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
        <AuthProvider>
        <Routes>
          {/* Auth routes */}
          <Route path="/login" element={<AuthLayout><Login /></AuthLayout>} />
          <Route path="/signup" element={<AuthLayout><Signup /></AuthLayout>} />

          {/* Student routes */}
          <Route path="/" element={<RequireRole role="student"><StudentLayout><Dashboard /></StudentLayout></RequireRole>} />
          <Route path="/restaurants" element={<RequireRole role="student"><StudentLayout><Restaurants /></StudentLayout></RequireRole>} />
          <Route path="/restaurants/:id" element={<RequireRole role="student"><StudentLayout><RestaurantDetail /></StudentLayout></RequireRole>} />
          <Route path="/wallet" element={<RequireRole role="student"><StudentLayout><WalletPage /></StudentLayout></RequireRole>} />
          <Route path="/history" element={<RequireRole role="student"><StudentLayout><History /></StudentLayout></RequireRole>} />
          <Route path="/gift" element={<RequireRole role="student"><StudentLayout><GiftPage /></StudentLayout></RequireRole>} />
          <Route path="/card-swap" element={<RequireRole role="student"><StudentLayout><CardSwapPage /></StudentLayout></RequireRole>} />
          <Route path="/welfare" element={<RequireRole role="student"><StudentLayout><WelfareRedemptionPage /></StudentLayout></RequireRole>} />

          {/* Restaurant routes */}
          <Route path="/r/dashboard" element={<RequireRole role="restaurant"><RestaurantLayout><RestaurantDashboard /></RestaurantLayout></RequireRole>} />
          <Route path="/r/menu" element={<RequireRole role="restaurant"><RestaurantLayout><MenuManagement /></RestaurantLayout></RequireRole>} />
          <Route path="/r/orders" element={<RequireRole role="restaurant"><RestaurantLayout><OrderManagement /></RestaurantLayout></RequireRole>} />
          <Route path="/r/tokens" element={<RequireRole role="restaurant"><RestaurantLayout><TokenRedemptionPage /></RestaurantLayout></RequireRole>} />
          <Route path="/r/cards" element={<RequireRole role="restaurant"><RestaurantLayout><CardRequests /></RestaurantLayout></RequireRole>} />
          <Route path="/r/reports" element={<RequireRole role="restaurant"><RestaurantLayout><StudentReports /></RestaurantLayout></RequireRole>} />
          <Route path="/r/students" element={<RequireRole role="restaurant"><RestaurantLayout><StudentCardsList /></RestaurantLayout></RequireRole>} />
          <Route path="/r/students/:studentId" element={<RequireRole role="restaurant"><RestaurantLayout><StudentDetailPage /></RestaurantLayout></RequireRole>} />
          <Route path="/r/subscription" element={<RequireRole role="restaurant"><RestaurantLayout><SubscriptionPage /></RestaurantLayout></RequireRole>} />
          <Route path="/r/welfare" element={<RequireRole role="restaurant"><RestaurantLayout><WelfareRequestsPage /></RestaurantLayout></RequireRole>} />

          {/* Admin routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<RequireRole role="admin"><AdminLayout><AdminDashboard /></AdminLayout></RequireRole>} />
          <Route path="/admin/restaurants" element={<RequireRole role="admin"><AdminLayout><AdminRestaurants /></AdminLayout></RequireRole>} />
          <Route path="/admin/students" element={<RequireRole role="admin"><AdminLayout><AdminStudents /></AdminLayout></RequireRole>} />
          <Route path="/admin/transactions" element={<RequireRole role="admin"><AdminLayout><AdminTransactions /></AdminLayout></RequireRole>} />
          <Route path="/admin/coupons" element={<RequireRole role="admin"><AdminLayout><AdminCoupons /></AdminLayout></RequireRole>} />
          <Route path="/admin/settings" element={<RequireRole role="admin"><AdminLayout><AdminSettings /></AdminLayout></RequireRole>} />

          <Route path="*" element={<NotFound />} />
        </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
