import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { api, extractApiError } from "../../lib/api";
import { useAuthStore } from "../../store/authStore";
import type { AuthResponse } from "../../types";

const schema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type RegisterFormValues = z.infer<typeof schema>;

export function RegisterPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    defaultValues: { firstName: "", lastName: "", email: "", password: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setErrorMessage(null);
    const validation = schema.safeParse(values);
    if (!validation.success) {
      setErrorMessage(validation.error.issues[0]?.message ?? "Invalid form data");
      return;
    }

    try {
      const response = await api.post<AuthResponse>("/auth/register", validation.data);
      setAuth(response.data.token, response.data.user);
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setErrorMessage(extractApiError(error, "Registration failed"));
    }
  });

  return (
    <div className="auth-page">
      <form className="card form" onSubmit={onSubmit}>
        <h1>Create account</h1>
        <label>
          First name
          <input type="text" {...register("firstName")} />
          {errors.firstName && <small className="error-text">{errors.firstName.message}</small>}
        </label>
        <label>
          Last name
          <input type="text" {...register("lastName")} />
          {errors.lastName && <small className="error-text">{errors.lastName.message}</small>}
        </label>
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
          {isSubmitting ? "Creating account..." : "Create account"}
        </button>
        <p>
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </div>
  );
}
