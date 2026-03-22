import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Eye, EyeOff, GraduationCap } from "lucide-react";
import { toast } from "sonner";

export default function Signup() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    universityName: "",
    studentId: "",
    course: "",
    yearOfStudy: "",
    password: "",
    confirmPassword: "",
  });

  const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    // Mock signup
    localStorage.setItem("stu_user", JSON.stringify({ name: `${form.firstName} ${form.lastName}`, email: form.email, university: form.universityName, studentId: form.studentId }));
    toast.success("Account created successfully!");
    navigate("/");
  };

  const inputClass = "w-full rounded-xl border border-border bg-card py-2.5 px-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1 px-5 pt-14 pb-8">
        <ScrollReveal>
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
              <GraduationCap size={22} />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight leading-none">Create Account</h1>
              <p className="text-sm text-muted-foreground mt-0.5">Join the student food platform</p>
            </div>
          </div>
        </ScrollReveal>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {/* Personal Details */}
          <ScrollReveal delay={80}>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Personal Details</p>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input required placeholder="First name" value={form.firstName} onChange={update("firstName")} className={inputClass} />
                <input required placeholder="Last name" value={form.lastName} onChange={update("lastName")} className={inputClass} />
              </div>
              <input required type="email" placeholder="Email address" value={form.email} onChange={update("email")} className={inputClass} />
              <input type="tel" placeholder="Phone number (optional)" value={form.phone} onChange={update("phone")} className={inputClass} />
              <input type="date" placeholder="Date of birth" value={form.dateOfBirth} onChange={update("dateOfBirth")} className={inputClass} />
            </div>
          </ScrollReveal>

          {/* University Details */}
          <ScrollReveal delay={160}>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">University Details</p>
            <div className="space-y-3">
              <input required placeholder="University name" value={form.universityName} onChange={update("universityName")} className={inputClass} />
              <input required placeholder="Student ID / Matricola" value={form.studentId} onChange={update("studentId")} className={inputClass} />
              <input required placeholder="Course / Degree" value={form.course} onChange={update("course")} className={inputClass} />
              <select required value={form.yearOfStudy} onChange={update("yearOfStudy")} className={inputClass}>
                <option value="" disabled>Year of study</option>
                <option value="1">1st Year</option>
                <option value="2">2nd Year</option>
                <option value="3">3rd Year</option>
                <option value="4">4th Year</option>
                <option value="5">5th Year</option>
                <option value="phd">PhD</option>
              </select>
            </div>
          </ScrollReveal>

          {/* Password */}
          <ScrollReveal delay={240}>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Security</p>
            <div className="space-y-3">
              <div className="relative">
                <input
                  required
                  type={showPassword ? "text" : "password"}
                  placeholder="Password (min 6 characters)"
                  value={form.password}
                  onChange={update("password")}
                  className={inputClass}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground active:scale-90">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <input
                required
                type="password"
                placeholder="Confirm password"
                value={form.confirmPassword}
                onChange={update("confirmPassword")}
                className={inputClass}
              />
            </div>
          </ScrollReveal>

          <ScrollReveal delay={300}>
            <button
              type="submit"
              className="w-full rounded-2xl bg-primary py-3 text-sm font-semibold text-primary-foreground shadow-lg active:scale-[0.98] transition-transform"
            >
              Create Account
            </button>
            <p className="mt-4 text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link to="/login" className="font-medium text-primary hover:underline">Log in</Link>
            </p>
          </ScrollReveal>
        </form>
      </div>
    </div>
  );
}
