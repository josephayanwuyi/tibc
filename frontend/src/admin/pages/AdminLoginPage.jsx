import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../shared/context/AuthContext";
import { useSiteContent } from "../../shared/context/SiteContext";
import { adminRoutePath, getMainSiteUrl } from "../../shared/lib/siteMode";
import { StatusBanner } from "../../shared/components/UIPrimitives";
import logoIcon from "../../shared/assets/36606132a4fb2ab2.svg";

export default function AdminLoginPage() {
  const { isAuthenticated, login } = useAuth();
  const { site_settings: settings } = useSiteContent();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const redirectTo = location.state?.from?.pathname || adminRoutePath("/");

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Please enter your church email and password.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      await login({ email: email.trim(), password, rememberMe });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || "Invalid email or password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#fff8f6] px-6 py-12 text-[#221a17]">
      <div className="w-full max-w-[448px] flex flex-col gap-8">
        {/* Brand Header */}
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex size-12 items-center justify-center rounded-[4px] border border-[#55433e] bg-[#140c0a]">
            <img src={logoIcon} alt="" className="size-6" />
          </div>
          <div>
            <p className="text-[12px] font-medium uppercase tracking-[1.2px] text-[#7e331d]">
              {settings?.church_name || "TEMPLE INDEPENDENT"} {settings?.church_subtitle || "BAPTIST CHURCH"}
            </p>
            <h1 className="mt-1 font-display text-[36px] leading-[40px] uppercase text-[#221a17]">
              CHURCH STAFF SIGN IN
            </h1>
            <p className="mt-1 text-[14px] text-[#55433e]">
              Authorized access for pastors and church administrators.
            </p>
          </div>
        </div>

        {/* Auth Card */}
        <div className="rounded-[8px] border border-[#dbc1ba] bg-white p-8">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {error && <StatusBanner message={error} onDismiss={() => setError("")} />}

            <div>
              <label htmlFor="admin-email" className="block text-[12px] font-semibold text-[#221a17] mb-1.5">
                Church Email
              </label>
              <input
                id="admin-email"
                type="text"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@tibcogbomoso.org"
                className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3.5 py-2.5 text-[14px] text-[#221a17] focus:border-[#7e331d] focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="admin-password" className="text-[12px] font-semibold text-[#221a17]">
                  Password
                </label>
              </div>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] py-2.5 pl-3.5 pr-10 text-[14px] text-[#221a17] focus:border-[#7e331d] focus:outline-none"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#55433e] hover:text-[#221a17]"
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-[13px] text-[#55433e] cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="size-4 accent-[#7e331d]"
              />
              <span>Keep me signed in on this device</span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-[4px] bg-[#7e331d] px-5 py-3 text-[14px] font-semibold text-white transition hover:bg-[#682816] disabled:opacity-60"
            >
              <span>{submitting ? "Signing in..." : "Sign In to Church Admin"}</span>
              <ArrowRight className="size-4" />
            </button>
          </form>
        </div>

        <div className="text-center">
          <a
            href={getMainSiteUrl("/")}
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#55433e] hover:text-[#221a17]"
          >
            <ArrowLeft className="size-3.5" />
            <span>Return to Public Website</span>
          </a>
        </div>
      </div>
    </div>
  );
}
