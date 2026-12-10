
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { useAuth } from "../hooks/useAuth";
import {
  registerSchema,
  type RegisterFormValues,
} from "../schemas/auth.schemas";
import { AuthPageLayout } from "../components/AuthPageLayout";
import { getApiErrorMessage } from "../../../lib/utils/getApiErrorMessage";

export function RegisterPage() {
  const { register: registerUser, login } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      first_name: "",
      last_name: "",
      email: "",
      password: "",
      confirm_password: "",
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError("");

    try {
      await registerUser({
        first_name: values.first_name?.trim() || null,
        last_name: values.last_name?.trim() || null,
        email: values.email,
        password: values.password,
      });

      await login({
        email: values.email,
        password: values.password,
      });

      navigate("/", { replace: true });
    } catch (error) {
      setServerError(
        getApiErrorMessage(error, "Registration failed. Please try again."),
      );
    }
  };

  const inputClass =
    "w-full rounded-lg border border-white/10 bg-[#090d18] px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500";

  return (
    <AuthPageLayout
      title="Create your account"
      description="Start tracking your coding practice and mock interviews."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {serverError && (
          <div role="alert" className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {serverError}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="first_name" className="mb-2 block text-sm font-medium text-slate-300">
              First name
            </label>
            <input id="first_name" placeholder="First name" {...register("first_name")} className={inputClass} />
            {errors.first_name && (
              <p className="mt-1 text-xs text-red-400">{errors.first_name.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="last_name" className="mb-2 block text-sm font-medium text-slate-300">
              Last name
            </label>
            <input id="last_name" placeholder="Last name" {...register("last_name")} className={inputClass} />
            {errors.last_name && (
              <p className="mt-1 text-xs text-red-400">{errors.last_name.message}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-300">
            Email address
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            {...register("email")}
            className={inputClass}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-300">
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            {...register("password")}
            className={inputClass}
          />
          {errors.password && (
            <p className="mt-1 text-xs text-red-400">{errors.password.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="confirm_password" className="mb-2 block text-sm font-medium text-slate-300">
            Confirm password
          </label>
          <input
            id="confirm_password"
            type="password"
            autoComplete="new-password"
            placeholder="Enter password again"
            {...register("confirm_password")}
            className={inputClass}
          />
          {errors.confirm_password && (
            <p className="mt-1 text-xs text-red-400">{errors.confirm_password.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-indigo-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-400">
        Already registered?{" "}
        <Link to="/login" className="font-semibold text-indigo-400 hover:text-indigo-300">
          Sign in
        </Link>
      </p>
    </AuthPageLayout>
  );
}
