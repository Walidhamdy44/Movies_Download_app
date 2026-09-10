import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { LockKey, UserPlus, SignIn, WarningCircle } from "@phosphor-icons/react";
import { useAuth } from "../hooks/useAuth";
import { useLanguage } from "../i18n";
import { Field, Input } from "../components/ui/Input";
import { Button } from "../components/ui/Button";

/**
 * Admin Login/Register Page - Midnight Film Index Direction
 * Accessible, keyboard friendly, clean card layout without decorative blur blobs
 */
export default function Admin() {
  const navigate = useNavigate();
  const { authenticated, login, register, loading } = useAuth();
  const { t, language } = useLanguage();

  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    username: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [generalError, setGeneralError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const errorSummaryRef = useRef(null);

  // Redirect if already authenticated
  useEffect(() => {
    if (authenticated && !loading) {
      navigate("/dashboard");
    }
  }, [authenticated, loading, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    if (generalError) {
      setGeneralError("");
    }
  };

  const validate = () => {
    const errors = {};
    if (!formData.email.trim()) {
      errors.email =
        language === "ar" ? "البريد الإلكتروني مطلوب" : "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errors.email =
        language === "ar"
          ? "يرجى إدخال بريد إلكتروني صحيح"
          : "Please enter a valid email address";
    }

    if (!formData.password) {
      errors.password =
        language === "ar" ? "كلمة المرور مطلوبة" : "Password is required";
    } else if (formData.password.length < 6) {
      errors.password =
        language === "ar"
          ? "يجب ألا تقل كلمة المرور عن 6 أحرف"
          : "Password must be at least 6 characters";
    }

    if (isRegister && !formData.username.trim()) {
      errors.username =
        language === "ar" ? "اسم المستخدم مطلوب" : "Username is required";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) {
      errorSummaryRef.current?.focus();
      return;
    }

    setIsSubmitting(true);
    setGeneralError("");

    try {
      let result;
      if (isRegister) {
        result = await register(
          formData.email.trim(),
          formData.username.trim(),
          formData.password,
        );
      } else {
        result = await login(formData.email.trim(), formData.password);
      }

      if (result.success) {
        navigate("/dashboard");
      } else {
        setGeneralError(
          result.error ||
            (language === "ar"
              ? "فشل تسجيل الدخول. يرجى المحاولة مرة أخرى."
              : "Authentication failed. Please check your credentials."),
        );
        errorSummaryRef.current?.focus();
      }
    } catch {
      setGeneralError(
        language === "ar"
          ? "حدث خطأ غير متوقع. يرجى المحاولة لاحقاً."
          : "An unexpected error occurred. Please try again later.",
      );
      errorSummaryRef.current?.focus();
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleMode = () => {
    setIsRegister((prev) => !prev);
    setGeneralError("");
    setFieldErrors({});
    setFormData({ email: "", password: "", username: "" });
  };

  if (loading) {
    return (
      <div
        className="min-h-[70vh] flex items-center justify-center p-6"
        aria-busy="true"
        aria-label={language === "ar" ? "جاري التحقق من الحساب" : "Checking authentication"}
      >
        <div className="w-10 h-10 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const hasErrors =
    Boolean(generalError) || Object.keys(fieldErrors).length > 0;

  return (
    <div className="min-h-[calc(100dvh-5rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Auth Card */}
        <div className="rounded-[var(--radius-xl)] bg-[var(--color-card)] border border-[var(--color-card-border)] p-6 sm:p-8 shadow-[var(--shadow-xl)] space-y-6">
          {/* Masthead Cue */}
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-[var(--radius-lg)] bg-[var(--color-muted)] border border-[var(--color-border-subtle)] text-[var(--color-accent)] flex items-center justify-center mx-auto shadow-[var(--shadow-sm)]">
              {isRegister ? (
                <UserPlus size={24} weight="bold" aria-hidden="true" />
              ) : (
                <LockKey size={24} weight="bold" aria-hidden="true" />
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              {isRegister ? t("auth.registerTitle") : t("auth.loginTitle")}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--color-muted-foreground)]">
              {isRegister
                ? t("auth.registerSubtitle")
                : t("auth.loginSubtitle")}
            </p>
          </div>

          {/* Form-level Error Banner */}
          {hasErrors && generalError && (
            <div
              ref={errorSummaryRef}
              tabIndex={-1}
              role="alert"
              aria-live="assertive"
              className="p-3.5 rounded-[var(--radius-md)] bg-[var(--color-danger-bg)] border border-[var(--color-danger-border)] text-[var(--color-danger-text)] text-xs sm:text-sm flex items-start gap-2.5 focus:outline-none"
            >
              <WarningCircle size={18} className="shrink-0 mt-0.5" aria-hidden="true" />
              <span>{generalError}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {/* Username (Register only) */}
            {isRegister && (
              <Field
                id="admin-username"
                label={t("auth.username")}
                required
                error={fieldErrors.username}
              >
                {({ id, errorId }) => (
                  <Input
                    id={id}
                    name="username"
                    type="text"
                    autoComplete="username"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="john_doe"
                    required
                    error={Boolean(fieldErrors.username)}
                    aria-describedby={errorId}
                  />
                )}
              </Field>
            )}

            {/* Email */}
            <Field
              id="admin-email"
              label={t("auth.email")}
              required
              error={fieldErrors.email}
            >
              {({ id, errorId }) => (
                <Input
                  id={id}
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="admin@example.com"
                  required
                  error={Boolean(fieldErrors.email)}
                  aria-describedby={errorId}
                />
              )}
            </Field>

            {/* Password */}
            <Field
              id="admin-password"
              label={t("auth.password")}
              required
              hint={isRegister ? (language === "ar" ? "6 أحرف كحد أدنى" : "At least 6 characters") : undefined}
              error={fieldErrors.password}
            >
              {({ id, hintId, errorId }) => (
                <Input
                  id={id}
                  name="password"
                  type="password"
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  required
                  showPasswordToggle={true}
                  error={Boolean(fieldErrors.password)}
                  aria-describedby={
                    [hintId, errorId].filter(Boolean).join(" ") || undefined
                  }
                />
              )}
            </Field>

            {/* Submit CTA */}
            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={isSubmitting}
                className="w-full justify-center"
                icon={isRegister ? <UserPlus size={18} /> : <SignIn size={18} />}
              >
                {isSubmitting
                  ? isRegister
                    ? t("auth.signingUp")
                    : t("auth.signingIn")
                  : isRegister
                  ? t("auth.signUp")
                  : t("auth.signIn")}
              </Button>
            </div>
          </form>

          {/* Mode Switcher */}
          <div className="pt-4 border-t border-[var(--color-border-subtle)] text-center">
            <p className="text-xs sm:text-sm text-[var(--color-muted-foreground)]">
              {isRegister ? t("auth.hasAccount") : t("auth.noAccount")}{" "}
              <button
                type="button"
                onClick={toggleMode}
                className="font-medium text-[var(--color-accent)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-[var(--radius-sm)] px-1"
              >
                {isRegister ? t("auth.signIn") : t("auth.signUp")}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
