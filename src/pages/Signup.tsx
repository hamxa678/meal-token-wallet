import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Eye, EyeOff, GraduationCap, Store } from "lucide-react";
import { toast } from "sonner";

type Role = "student" | "restaurant";

export default function Signup() {
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>("student");
  const [showPassword, setShowPassword] = useState(false);

  // Student fields
  const [studentForm, setStudentForm] = useState({
    firstName: "", lastName: "", email: "", phone: "", dateOfBirth: "",
    universityName: "", studentId: "", course: "", yearOfStudy: "",
    password: "", confirmPassword: "",
  });

  // Restaurant fields
  const [restForm, setRestForm] = useState({
    restaurantName: "", ownerName: "", email: "", phone: "",
    address: "", city: "", cuisineType: "", seatingCapacity: "",
    vatNumber: "", password: "", confirmPassword: "",
  });

  const updateStudent = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setStudentForm((prev) => ({ ...prev, [field]: e.target.value }));

  const updateRest = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setRestForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const form = role === "student" ? studentForm : restForm;
    if (form.password !== form.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (role === "student") {
      localStorage.setItem("stu_user", JSON.stringify({
        name: `${studentForm.firstName} ${studentForm.lastName}`,
        email: studentForm.email,
        university: studentForm.universityName,
        studentId: studentForm.studentId,
        role: "student",
      }));
      localStorage.setItem("stu_logged_in", "true");
      toast.success("Student account created!");
      navigate("/");
    } else {
      localStorage.setItem("rest_user", JSON.stringify({
        name: restForm.restaurantName,
        owner: restForm.ownerName,
        email: restForm.email,
        address: restForm.address,
        city: restForm.city,
        cuisineType: restForm.cuisineType,
        role: "restaurant",
      }));
      localStorage.setItem("rest_logged_in", "true");
      toast.success("Restaurant account created!");
      navigate("/r/dashboard");
    }
  };

  const inputClass = "w-full rounded-xl border border-border bg-card py-2.5 px-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1 px-5 pt-14 pb-8">
        <ScrollReveal>
          <div className="flex items-center gap-3 mb-2">
            <div className={`flex h-11 w-11 items-center justify-center rounded-2xl text-primary-foreground ${role === "student" ? "bg-primary" : "bg-accent"}`}>
              {role === "student" ? <GraduationCap size={22} /> : <Store size={22} />}
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight leading-none">Create Account</h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                {role === "student" ? "Join as a student" : "Register your restaurant"}
              </p>
            </div>
          </div>
        </ScrollReveal>

        {/* Role Toggle */}
        <ScrollReveal delay={40}>
          <div className="mt-5 flex rounded-xl bg-secondary p-1 gap-1">
            {(["student", "restaurant"] as Role[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`flex-1 rounded-lg py-2 text-sm font-medium transition-all active:scale-[0.97] ${
                  role === r
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {r === "student" ? "Student" : "Restaurant"}
              </button>
            ))}
          </div>
        </ScrollReveal>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {role === "student" ? (
            <>
              <ScrollReveal delay={80}>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Personal Details</p>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <input required placeholder="First name" value={studentForm.firstName} onChange={updateStudent("firstName")} className={inputClass} />
                    <input required placeholder="Last name" value={studentForm.lastName} onChange={updateStudent("lastName")} className={inputClass} />
                  </div>
                  <input required type="email" placeholder="Email address" value={studentForm.email} onChange={updateStudent("email")} className={inputClass} />
                  <input type="tel" placeholder="Phone number (optional)" value={studentForm.phone} onChange={updateStudent("phone")} className={inputClass} />
                  <input type="date" placeholder="Date of birth" value={studentForm.dateOfBirth} onChange={updateStudent("dateOfBirth")} className={inputClass} />
                </div>
              </ScrollReveal>
              <ScrollReveal delay={160}>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">University Details</p>
                <div className="space-y-3">
                  <input required placeholder="University name" value={studentForm.universityName} onChange={updateStudent("universityName")} className={inputClass} />
                  <input required placeholder="Student ID / Matricola" value={studentForm.studentId} onChange={updateStudent("studentId")} className={inputClass} />
                  <input required placeholder="Course / Degree" value={studentForm.course} onChange={updateStudent("course")} className={inputClass} />
                  <select required value={studentForm.yearOfStudy} onChange={updateStudent("yearOfStudy")} className={inputClass}>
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
            </>
          ) : (
            <>
              <ScrollReveal delay={80}>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Restaurant Details</p>
                <div className="space-y-3">
                  <input required placeholder="Restaurant name" value={restForm.restaurantName} onChange={updateRest("restaurantName")} className={inputClass} />
                  <input required placeholder="Owner full name" value={restForm.ownerName} onChange={updateRest("ownerName")} className={inputClass} />
                  <input required type="email" placeholder="Email address" value={restForm.email} onChange={updateRest("email")} className={inputClass} />
                  <input type="tel" placeholder="Phone number" value={restForm.phone} onChange={updateRest("phone")} className={inputClass} />
                </div>
              </ScrollReveal>
              <ScrollReveal delay={160}>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Location & Type</p>
                <div className="space-y-3">
                  <input required placeholder="Full address" value={restForm.address} onChange={updateRest("address")} className={inputClass} />
                  <input required placeholder="City" value={restForm.city} onChange={updateRest("city")} className={inputClass} />
                  <select required value={restForm.cuisineType} onChange={updateRest("cuisineType")} className={inputClass}>
                    <option value="" disabled>Type of cuisine</option>
                    <option value="italian">Italian</option>
                    <option value="turkish">Turkish</option>
                    <option value="japanese">Japanese</option>
                    <option value="indian">Indian</option>
                    <option value="american">American</option>
                    <option value="chinese">Chinese</option>
                    <option value="other">Other</option>
                  </select>
                  <input type="number" placeholder="Seating capacity" value={restForm.seatingCapacity} onChange={updateRest("seatingCapacity")} className={inputClass} />
                  <input placeholder="VAT / P.IVA number" value={restForm.vatNumber} onChange={updateRest("vatNumber")} className={inputClass} />
                </div>
              </ScrollReveal>
            </>
          )}

          {/* Password */}
          <ScrollReveal delay={240}>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Security</p>
            <div className="space-y-3">
              <div className="relative">
                <input
                  required
                  type={showPassword ? "text" : "password"}
                  placeholder="Password (min 6 characters)"
                  value={role === "student" ? studentForm.password : restForm.password}
                  onChange={role === "student" ? updateStudent("password") : updateRest("password")}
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
                value={role === "student" ? studentForm.confirmPassword : restForm.confirmPassword}
                onChange={role === "student" ? updateStudent("confirmPassword") : updateRest("confirmPassword")}
                className={inputClass}
              />
            </div>
          </ScrollReveal>

          <ScrollReveal delay={300}>
            <button
              type="submit"
              className={`w-full rounded-2xl py-3 text-sm font-semibold text-primary-foreground shadow-lg active:scale-[0.98] transition-transform ${role === "student" ? "bg-primary" : "bg-accent"}`}
            >
              {role === "student" ? "Create Student Account" : "Register Restaurant"}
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
