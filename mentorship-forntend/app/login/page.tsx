"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faGoogle,
  faGithub,
  faLinkedinIn,
} from "@fortawesome/free-brands-svg-icons";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      // STEP 1: Login request
      const response = await fetch(
        "http://localhost:8081/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        }
      );

      const token = await response.text();

      if (!response.ok) {
        throw new Error(token || "Login failed");
      }

      // STEP 2: Read JWT payload
      const payload = JSON.parse(
        atob(
          token.split(".")[1]
            .replace(/-/g, "+")
            .replace(/_/g, "/")
        )
      );

      const role = payload.role;

      if (role !== "STUDENT" && role !== "MENTOR") {
        throw new Error("Invalid user role");
      }

      // STEP 3: Student login
      if (role === "STUDENT") {
        localStorage.setItem("token", token);
        localStorage.setItem("role", role);

        window.location.assign("/student/dashboard");
        return;
      }

      // STEP 4: Check mentor approval status
      const statusResponse = await fetch(
        "http://localhost:8081/api/auth/mentor-status",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!statusResponse.ok) {
        throw new Error(
          "Unable to check mentor approval status"
        );
      }

      const statusData: { mentorStatus: string } =
        await statusResponse.json();

      // STEP 5: Save login information
      localStorage.setItem("token", token);
      localStorage.setItem("role", role);

      // STEP 6: Redirect based on approval status
      if (statusData.mentorStatus === "PENDING") {
        window.location.assign("/mentor/pending");
        return;
      }

      if (statusData.mentorStatus === "APPROVED") {
        window.location.assign("/mentor/dashboard");
        return;
      }

      if (statusData.mentorStatus === "REJECTED") {
        localStorage.removeItem("token");
        localStorage.removeItem("role");

        throw new Error(
          "Your mentor application has been rejected."
        );
      }

      throw new Error("Unknown mentor application status");

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  const socialBtn =
    "flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50";

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-900 p-4">
      <div className="grid h-[90vh] min-h-150 w-full max-w-4xl grid-cols-1 overflow-hidden rounded-2xl shadow-2xl md:grid-cols-2">

        {/* LEFT PANEL */}
        <div className="hidden flex-col justify-between bg-linear-to-br from-blue-600 to-purple-400 p-10 text-white md:flex">

          <div className="flex items-center gap-3 font-semibold">
            <span className="rounded-lg bg-white/20 px-2 py-1">
              DM
            </span>
            DevMentor
          </div>

          <div>
            <h1 className="text-4xl font-bold leading-tight">
              Grow Together.
              <br />
              Build Together.
              <br />
              Learn Together.
            </h1>

            <p className="mt-4 text-sm leading-6 text-white/90">
              Connect with experienced developers, collaborate on real code
              and accelerate your development journey.
            </p>
          </div>

          <p className="text-xs">
            Your journey from learner to developer starts here.
          </p>
        </div>

        {/* RIGHT PANEL */}
        <div className="flex min-h-0 flex-col justify-center bg-gray-50 p-6 sm:p-8 md:p-10">

          <div>
            <p className="text-xs font-semibold tracking-widest text-blue-600">
              WELCOME BACK
            </p>

            <h2 className="mt-1 text-2xl font-bold text-gray-800">
              Sign in to your account
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Enter your details to continue your journey.
            </p>
          </div>

          {/* LOGIN FORM */}
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Email Address
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5 pr-16 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-gray-500"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-blue-600 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>

          </form>

          {/* ERROR MESSAGE */}
          {error && (
            <p className="mt-3 text-center text-sm text-red-600">
              {error}
            </p>
          )}

          {/* SOCIAL LOGIN */}
          <div className="my-5 flex items-center gap-3 text-xs text-gray-400">
            <div className="h-px flex-1 bg-gray-200" />
            or continue with
            <div className="h-px flex-1 bg-gray-200" />
          </div>

          <div className="grid grid-cols-3 gap-2">

            <button type="button" className={socialBtn}>
              <FontAwesomeIcon
                icon={faGoogle}
                className="text-red-500 h-4 w-4"
              />
              Google
            </button>

            <button type="button" className={socialBtn}>
              <FontAwesomeIcon
                icon={faGithub}
                className="text-gray-900 h-4 w-4"
              />
              GitHub
            </button>

            <button type="button" className={socialBtn}>
              <FontAwesomeIcon
                icon={faLinkedinIn}
                className="text-blue-700 h-4 w-4"
              />
              LinkedIn
            </button>

          </div>

          <p className="mt-6 text-center text-sm text-gray-500">
            Don&apos;t have an account?{" "}
            <Link
              href="/signup"
              className="font-medium text-blue-600 hover:underline"
            >
              Create Account
            </Link>
          </p>

        </div>
      </div>
    </main>
  );
}