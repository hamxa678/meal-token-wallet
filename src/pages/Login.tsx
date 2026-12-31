import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Eye, EyeOff, GraduationCap, Store } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { loadAccount } from "@/hooks/useAuth";
import { errorMessage } from "@/lib/platform";

type Role = "student" | "restaurant";

export default function Login() {
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [busy, setBusy] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      const account = await loadAccount(data.user.id);
      if (!account.roles.includes(role)) {
        await supabase.auth.signOut();
        toast.error(`This is not a ${role} account`);
        return;
      }
      toast.success(`Welcome back, ${role === "student" ? account.student?.first_name : account.restaurant?.name}!`);
      navigate(role === "student" ? "/" : "/r/dashboard");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const inputClass = "w-full rounded-xl border border-border bg-card py-2.5 px-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <div className="min-h-screen flex flex-col justify-center px-5">
      <ScrollReveal>
        <div className="flex flex-col items-center mb-8">
          <div className={`flex h-16 w-16 items-center justify-center rounded-3xl text-primary-foreground mb-4 ${role === "student" ? "bg-primary" : "bg-accent"}`}>
            {role === "student" ? <GraduationCap size={28} /> : <Store size={28} />}
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Welcome Back</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Log in as {role === "student" ? "a student" : "a restaurant"}
          </p>
        </div>
      </ScrollReveal>

      {/* Role Toggle */}
      <ScrollReveal delay={40}>
        <div className="mb-6 flex rounded-xl bg-secondary p-1 gap-1">
          {(["student", "restaurant"] as Role[]).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={`flex-1 rounded-lg py-2 text-sm font-medium transition-all active:scale-[0.97] ${
                role === r ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {r === "student" ? "Student" : "Restaurant"}
            </button>
          ))}
        </div>
      </ScrollReveal>

      <form onSubmit={handleLogin} className="space-y-4">
        <ScrollReveal delay={80}>
          <input required type="email" aria-label="Email address" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
        </ScrollReveal>
        <ScrollReveal delay={140}>
          <div className="relative">
            <input required type={showPassword ? "text" : "password"} aria-label="Password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground active:scale-90">
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </ScrollReveal>
        <ScrollReveal delay={200}>
          <button
            type="submit"
            disabled={busy}
            className={`w-full rounded-2xl py-3 text-sm font-semibold text-primary-foreground shadow-lg active:scale-[0.98] transition-transform ${role === "student" ? "bg-primary" : "bg-accent"}`}
          >
            {busy ? "Logging in…" : "Log In"}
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
