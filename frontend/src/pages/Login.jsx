import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

import AuthShell from "../components/AuthShell";
import api from "../services/api";

export default function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        email: form.email,
        password: form.password,
      });

      if (!response.data?.token || !response.data?.user) {
        setError("The server returned an invalid login response. Please try again.");
        return;
      }

      localStorage.setItem("rhythm_token", response.data.token);
      localStorage.setItem(
        "rhythm_user",
        JSON.stringify(response.data.user)
      );

      navigate("/camera");
    } catch (err) {
      const status = err.response?.status;
      const serverMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.response?.data?.msg;

      // Keep authentication failures consistent and avoid revealing
      // whether an email address is registered.
      if (status === 401) {
        setError("Invalid email or password.");
      } else if (status === 400) {
        setError(serverMessage || "Please check your email and password.");
      } else if (status >= 500) {
        setError("The login service is temporarily unavailable. Please try again later.");
      } else if (!err.response) {
        setError(
          err.code === "ECONNABORTED"
            ? "The login request timed out. Please try again."
            : "Unable to connect to the login service. Check your connection and try again."
        );
      } else {
        setError(serverMessage || "Unable to login. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to continue your personalized music experience."
      footer={
        <>
          Don't have an account?{" "}
          <Link to="/register">Create account</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          name="email"
          placeholder="Email address"
          value={form.email}
          onChange={handleChange}
          autoComplete="email"
          required
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          autoComplete="current-password"
          required
        />

        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </AuthShell>
  );
}
