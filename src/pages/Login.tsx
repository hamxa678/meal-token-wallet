import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Eye, EyeOff, UtensilsCrossed } from "lucide-react";
import { toast } from "sonner";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Mock login — check if user exists in localStorage
    const stored = localStorage.getItem("stu_user");
    if (!stored) {
      toast.error("No account found. Please sign up first.");
      return;
    }
    const user = JSON.parse(stored);
    if (user.email !== email) {
      toast.error("Invalid email or password");
      return;
    }
    localStorage.setItem("stu_logged_in", "true");
    toast.success(`Welcome back, ${user.name.split(" ")[0]}!`);
    navigate("/");
  };

  const inputClass = "w-full rounded-xl border border-border bg-card py-2.5 px-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <div className="min-h-screen flex flex-col justify-center px-5">
      <ScrollReveal>
        <div className="flex flex-col items-center mb-8">
          <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-primary text-primary-foreground mb-4">
            <UtensilsCrossed size={28} />
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Welcome Back</h1>
          <p className="mt-1 text-sm text-muted-foreground">Log in to your student account</p>
        </div>
      </ScrollReveal>

      <form onSubmit={handleLogin} className="space-y-4">
        <ScrollReveal delay={80}>
          <input
            required
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
        </ScrollReveal>
        <ScrollReveal delay={140}>
          <div className="relative">
            <input
              required
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground active:scale-90">
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </ScrollReveal>
        <ScrollReveal delay={200}>
          <button
            type="submit"
            className="w-full rounded-2xl bg-primary py-3 text-sm font-semibold text-primary-foreground shadow-lg active:scale-[0.98] transition-transform"
          >
            Log In
          </button>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            Don't have an account?{" "}
            <Link to="/signup" className="font-medium text-primary hover:underline">Sign up</Link>
          </p>
        </ScrollReveal>
      </form>
    </div>
  );
}
