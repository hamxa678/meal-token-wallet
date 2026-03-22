import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate, useLocation } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BottomNav } from "@/components/BottomNav";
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

const queryClient = new QueryClient();

function RequireAuth({ children }: { children: React.ReactNode }) {
  const loggedIn = localStorage.getItem("stu_logged_in") === "true";
  const location = useLocation();
  if (!loggedIn) return <Navigate to="/login" state={{ from: location }} replace />;
  return <>{children}</>;
}

function AuthLayout({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto max-w-lg">{children}</div>;
}

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-lg">
      {children}
      <BottomNav />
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
          {/* Auth routes (no bottom nav) */}
          <Route path="/login" element={<AuthLayout><Login /></AuthLayout>} />
          <Route path="/signup" element={<AuthLayout><Signup /></AuthLayout>} />

          {/* Protected routes */}
          <Route path="/" element={<RequireAuth><AppLayout><Dashboard /></AppLayout></RequireAuth>} />
          <Route path="/restaurants" element={<RequireAuth><AppLayout><Restaurants /></AppLayout></RequireAuth>} />
          <Route path="/restaurants/:id" element={<RequireAuth><AppLayout><RestaurantDetail /></AppLayout></RequireAuth>} />
          <Route path="/wallet" element={<RequireAuth><AppLayout><WalletPage /></AppLayout></RequireAuth>} />
          <Route path="/history" element={<RequireAuth><AppLayout><History /></AppLayout></RequireAuth>} />
          <Route path="/gift" element={<RequireAuth><AppLayout><GiftPage /></AppLayout></RequireAuth>} />
          <Route path="/card-swap" element={<RequireAuth><AppLayout><CardSwapPage /></AppLayout></RequireAuth>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
