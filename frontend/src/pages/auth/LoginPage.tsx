import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { z } from "zod";
import { api, extractApiError } from "../../lib/api";
import { useAuthStore } from "../../store/authStore";
import type { AuthResponse } from "../../types";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof schema>;

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setErrorMessage(null);
    const validation = schema.safeParse(values);
    if (!validation.success) {
      setErrorMessage(validation.error.issues[0]?.message ?? "Invalid form data");
      return;
    }

    try {
      const response = await api.post<AuthResponse>("/auth/login", validation.data);
      setAuth(response.data.token, response.data.user);
      const from = (location.state as { from?: string } | null)?.from ?? "/dashboard";
      navigate(from, { replace: true });
    } catch (error) {
      setErrorMessage(extractApiError(error, "Login failed"));
    }
  });

  return (
    <div className="auth-page">
      <form className="card form" onSubmit={onSubmit}>
        <h1>Sign in to OpsPilot</h1>
        <label>
          Email
          <input type="email" {...register("email")} />
          {errors.email && <small className="error-text">{errors.email.message}</small>}
        </label>
        <label>
          Password
          <input type="password" {...register("password")} />
          {errors.password && <small className="error-text">{errors.password.message}</small>}
        </label>
        {errorMessage && <p className="error-text">{errorMessage}</p>}
        <button type="submit" className="button" disabled={isSubmitting}>
          {isSubmitting ? "Signing in..." : "Sign in"}
        </button>
        <p>
          Need an account? <Link to="/register">Create one</Link>
        </p>
      </form>
    </div>
  );
}
