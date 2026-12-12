import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ArrowRight } from "lucide-react";

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8000";

export default function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch(`${BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.detail || "Invalid credentials");
      }

      const data = await response.json();
      login(data.token);
      navigate("/admin/dashboard");
    } catch (err: any) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-[min(552px,90%)] mx-auto my-8 md:my-9 min-h-[60vh]">
      <Link to="/" className="inline-block mb-6 text-sm text-[#205493] hover:underline">
        ← Back to home
      </Link>

      <h1 className="text-[29px] font-semibold text-[#172B44] mb-2">
        Officer sign in
      </h1>
      <p className="text-[#526477] mb-6">
        Sign in to the investigation workspace.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block font-semibold text-sm text-[#172B44]">
          Username
          <input
            name="username"
            type="text"
            autoComplete="username"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="cpg-input mt-1.5"
          />
        </label>

        <label className="block font-semibold text-sm text-[#172B44]">
          Password
          <input
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="cpg-input mt-1.5"
          />
        </label>

        <label className="inline-flex items-center gap-2 text-sm font-medium text-[#263749] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={showPassword}
            onChange={(e) => setShowPassword(e.target.checked)}
            className="w-4 h-4 accent-[#205493]"
          />
          <span>Show password</span>
        </label>

        {error && (
          <p role="alert" className="text-sm font-medium text-[#9A312B] bg-[#FCE9E6] px-3 py-2.5 rounded">
            {error}
          </p>
        )}

        <div className="pt-1 flex flex-wrap items-center gap-4">
          <button type="submit" disabled={isLoading} className="cpg-btn">
            <span>{isLoading ? "Signing in..." : "Sign in"}</span>
            {!isLoading && <ArrowRight size={18} aria-hidden="true" />}
          </button>
          <Link to="/" className="text-sm font-medium text-[#205493] hover:underline">
            Return to public portal
          </Link>
        </div>
      </form>
    </div>
  );
}
