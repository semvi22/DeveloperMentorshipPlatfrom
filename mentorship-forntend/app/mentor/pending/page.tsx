"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8081";

export default function MentorPendingPage() {
  const [status, setStatus] = useState("PENDING");
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (!token || role !== "MENTOR") {
      window.location.assign("/login");
      return;
    }

    let active = true;

    const checkStatus = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/auth/mentor-status`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Could not check application status.");
        }

        const data: { mentorStatus: string } =
          await response.json();

        if (!active) return;

        setStatus(data.mentorStatus);
        setError("");
        setChecking(false);

        if (data.mentorStatus === "APPROVED") {
          window.location.assign("/mentor/dashboard");
        }

        if (data.mentorStatus === "REJECTED") {
          localStorage.removeItem("token");
          localStorage.removeItem("role");
        }

      } catch {
        if (active) {
          setError("Unable to connect. Retrying shortly...");
          setChecking(false);
        }
      }
    };

    checkStatus();

    const interval = setInterval(checkStatus, 5000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-900 p-4">

      <div className="w-full max-w-lg rounded-2xl bg-white p-8 text-center shadow-2xl">

        {status === "PENDING" && (
          <>
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-blue-100">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
            </div>

            <h1 className="mt-6 text-2xl font-bold text-gray-800">
              Application Under Review
            </h1>

            <p className="mt-3 text-sm leading-6 text-gray-600">
              Thank you for registering as a mentor at DevMentor.
              Your application is currently being reviewed.
            </p>

            <div className="mt-6 rounded-lg bg-blue-50 p-4">
              <p className="font-semibold text-blue-700">
                Application Status: Pending
              </p>

              <p className="mt-2 text-sm text-gray-600">
                Approval usually takes approximately 5 minutes.
                This page checks your status automatically.
              </p>
            </div>

            <p className="mt-5 text-xs text-gray-500">
              {checking
                ? "Checking your application..."
                : error || "We are waiting for your approval."}
            </p>
          </>
        )}

        {status === "REJECTED" && (
          <>
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-100 text-4xl text-red-600">
              ✕
            </div>

            <h1 className="mt-6 text-2xl font-bold text-gray-800">
              Application Rejected
            </h1>

            <p className="mt-3 text-sm text-gray-600">
              Unfortunately, your mentor application was not approved.
              Please contact the DevMentor team for further information.
            </p>

            <Link
              href="/login"
              className="mt-6 inline-block rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Back to Login
            </Link>
          </>
        )}

      </div>
    </main>
  );
}