import { type SyntheticEvent, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ApiError } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { Button } from "../components/Button";
import { Field } from "../components/Field";
import { PasswordField } from "../components/PasswordField";
import { AuthShell, FormError } from "./AuthShell";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function passwordStrength(password: string): 0 | 1 | 2 | 3 {
  if (password.length < 8) return 0;
  const variety = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((re) => re.test(password)).length;
  if (password.length >= 12 && variety >= 3) return 3;
  return variety >= 3 ? 2 : 1;
}

const STRENGTH = [
  { label: "Too short (min. 8 characters)", color: "bg-red-400", text: "text-red-600" },
  { label: "Weak", color: "bg-orange-400", text: "text-orange-600" },
  { label: "Good", color: "bg-lime-500", text: "text-lime-700" },
  { label: "Strong", color: "bg-emerald-500", text: "text-emerald-700" },
] as const;

export function RegisterPage() {
  const { authenticate, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [touched, setTouched] = useState({ email: false, confirm: false });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) return <Navigate to="/browse" replace />;

  const emailError = touched.email && !EMAIL_RE.test(email) ? "Enter a valid email address." : null;
  const confirmError = touched.confirm && confirm !== password ? "Passwords do not match." : null;
  const strength = passwordStrength(password);
  const valid = EMAIL_RE.test(email) && strength > 0 && confirm === password;

  const submit = async (e: SyntheticEvent) => {
    e.preventDefault();
    if (!valid) return;
    setError(null);
    setLoading(true);
    try {
      await authenticate("register", email, password);
      void navigate("/browse", { replace: true });
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 409
          ? "An account with this email already exists. Try logging in instead."
          : "We could not create your account. If the server was asleep, wait a few seconds and try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Start tracking your collection in under a minute."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-indigo-600 hover:text-indigo-500">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={(e) => void submit(e)} className="space-y-5" noValidate>
        <FormError message={error} />
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, email: true }))}
          error={emailError}
          placeholder="you@example.com"
        />
        <div>
          <PasswordField
            label="Password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {password && (
            <div className="mt-2" aria-live="polite">
              <div className="flex gap-1.5" aria-hidden="true">
                {[1, 2, 3].map((n) => (
                  <span
                    key={n}
                    className={`h-1.5 flex-1 rounded-full ${strength >= n ? STRENGTH[strength].color : "bg-slate-200"}`}
                  />
                ))}
              </div>
              <p className={`mt-1.5 text-sm ${STRENGTH[strength].text}`}>
                {STRENGTH[strength].label}
              </p>
            </div>
          )}
        </div>
        <PasswordField
          label="Confirm password"
          autoComplete="new-password"
          required
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, confirm: true }))}
          error={confirmError}
        />
        <Button
          type="submit"
          size="lg"
          loading={loading}
          disabled={!valid || loading}
          className="w-full"
        >
          Create account
        </Button>
      </form>
    </AuthShell>
  );
}
