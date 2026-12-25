"use client";

import { useState, type FormEvent, type ChangeEvent } from "react";
import Link from "next/link";

type Role = "STUDENT" | "MENTOR";

type FormData = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone: string;
  collegeName: string;
  github: string;
  linkedin: string;
  workingEmail: string;
  company: string;
  jobTitle: string;
  experience: string;
  portfolio: string;
  introduction: string;
  mentorReason: string;
};

type FieldProps = {
  label: string;
  name: keyof FormData;
  value: string;
  placeholder: string;
  type?: string;
  required?: boolean;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
};

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const labelClass = "mb-1.5 block text-sm font-medium text-gray-700";

function Field({
  label,
  name,
  value,
  placeholder,
  type = "text",
  required = true,
  onChange,
}: FieldProps) {
  return (
    <div>
      <label htmlFor={name} className={labelClass}>
        {label}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={inputClass}
        required={required}
      />
    </div>
  );
}

export default function SignupPage() {
  const [role, setRole] = useState<Role>("STUDENT");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("error");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [form, setForm] = useState<FormData>({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    collegeName: "",
    github: "",
    linkedin: "",
    workingEmail: "",
    company: "",
    jobTitle: "",
    experience: "",
    portfolio: "",
    introduction: "",
    mentorReason: "",
  });

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));
  };

  // CONNECTED TO SPRING BOOT BACKEND
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setMessage("");

    if (form.password !== form.confirmPassword) {
      setMessageType("error");
      setMessage("Passwords do not match.");
      return;
    }

    if (form.password.length < 8) {
      setMessageType("error");
      setMessage("Password must be at least 8 characters.");
      return;
    }

    if (
      role === "MENTOR" &&
      form.workingEmail &&
      form.email.toLowerCase() === form.workingEmail.toLowerCase()
    ) {
      setMessageType("error");
      setMessage("Use a different personal and working email.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(
        "http://localhost:8081/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: form.name.trim(),
            email: form.email.trim(),
            password: form.password,
            role: role,
          
            phone: form.phone,
            linkedin: form.linkedin,
          
            collegeName: role === "STUDENT" ? form.collegeName : "",
            github: form.github,
          
            workingEmail: form.workingEmail,
            company: form.company,
            jobTitle: form.jobTitle,
            experience: form.experience,
            portfolio: form.portfolio,
            introduction: form.introduction,
            mentorReason: form.mentorReason,
          }),
        }
      );

      const responseText = await response.text();

      if (!response.ok) {
        setMessageType("error");
        setMessage(responseText || "Registration failed. Please try again.");
        return;
      }

      setMessageType("success");

      setMessage(
        role === "STUDENT"
          ? responseText || "Student registration successful!"
          : "Mentor application submitted. Your application is pending approval."
      );

      // Clear the form after successful registration.
      setForm({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        phone: "",
        collegeName: "",
        github: "",
        linkedin: "",
        workingEmail: "",
        company: "",
        jobTitle: "",
        experience: "",
        portfolio: "",
        introduction: "",
        mentorReason: "",
      });
    } catch (error) {
      console.error("Registration error:", error);

      setMessageType("error");
      setMessage(
        "Cannot connect to the backend. Check that Spring Boot is running on port 8081."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F7F8FA] p-4">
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

          <div>
            <p className="text-sm font-medium">
              {role === "STUDENT"
                ? "Start your journey as a developer."
                : "Share your knowledge. Inspire developers."}
            </p>

            <p className="mt-3 text-xs text-white/80">
              Your journey from learner to developer starts here.
            </p>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="flex min-h-0 flex-col bg-gray-50 p-6 sm:p-8 md:p-10">

          {/* HEADER */}
          <div className="shrink-0">
            <p className="text-xs font-semibold tracking-widest text-blue-600">
              JOIN DEvMENTOR
            </p>

            <h2 className="mt-1 text-2xl font-bold text-gray-800">
              Create your account
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Enter your details to get started.
            </p>
          </div>

          {/* FORM */}
          <form
            onSubmit={handleSubmit}
            className="mt-6 min-h-0 flex-1 space-y-4 overflow-y-auto pr-2"
          >

            {/* ROLE SELECTION */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Register as
              </label>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setRole("STUDENT");
                    setMessage("");
                  }}
                  className={`rounded-lg border px-4 py-3 text-sm font-semibold transition ${
                    role === "STUDENT"
                      ? "border-blue-600 bg-blue-600 text-white shadow-md"
                      : "border-gray-200 bg-white text-gray-700 hover:border-blue-400 hover:bg-blue-50"
                  }`}
                >
                  Student
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setRole("MENTOR");
                    setMessage("");
                  }}
                  className={`rounded-lg border px-4 py-3 text-sm font-semibold transition ${
                    role === "MENTOR"
                      ? "border-blue-600 bg-blue-600 text-white shadow-md"
                      : "border-gray-200 bg-white text-gray-700 hover:border-blue-400 hover:bg-blue-50"
                  }`}
                >
                  Mentor
                </button>
              </div>
            </div>

            <div className="h-px bg-gray-200" />

            {/* PERSONAL INFORMATION */}
            <h3 className="text-sm font-bold text-gray-800">
              Personal Information
            </h3>

            <Field
              label="Full Name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter your full name"
            />

            <Field
              label="Email Address"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              type="email"
            />

            <Field
              label="Phone Number"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="Enter your phone number"
              type="tel"
            />

            {/* STUDENT DETAILS */}
            {role === "STUDENT" && (
              <div className="space-y-4">
                <div className="h-px bg-gray-200" />

                <h3 className="text-sm font-bold text-gray-800">
                  Academic Information
                </h3>

                <Field
                  label="College Name"
                  name="collegeName"
                  value={form.collegeName}
                  onChange={handleChange}
                  placeholder="Enter your college name"
                />

                <h3 className="text-sm font-bold text-gray-800">
                  Professional Profiles (Optional)
                </h3>

                <Field
                  label="GitHub Profile"
                  name="github"
                  value={form.github}
                  onChange={handleChange}
                  placeholder="https://github.com/username"
                  type="url"
                  required={false}
                />

                <Field
                  label="LinkedIn Profile"
                  name="linkedin"
                  value={form.linkedin}
                  onChange={handleChange}
                  placeholder="https://linkedin.com/in/username"
                  type="url"
                  required={false}
                />
              </div>
            )}

            {/* MENTOR DETAILS */}
            {role === "MENTOR" && (
              <div className="space-y-4">
                <div className="h-px bg-gray-200" />

                <h3 className="text-sm font-bold text-gray-800">
                  Professional Information
                </h3>

                <Field
                  label="Company / Organization"
                  name="company"
                  value={form.company}
                  onChange={handleChange}
                  placeholder="Enter company name"
                />

                <Field
                  label="Current Job Title"
                  name="jobTitle"
                  value={form.jobTitle}
                  onChange={handleChange}
                  placeholder="e.g. Software Developer"
                />

                <div>
                  <label htmlFor="experience" className={labelClass}>
                    Years of Experience
                  </label>

                  <select
                    id="experience"
                    name="experience"
                    value={form.experience}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  >
                    <option value="">Select experience</option>
                    <option value="0-1">Less than 1 year</option>
                    <option value="1-3">1–3 years</option>
                    <option value="3-5">3–5 years</option>
                    <option value="5-10">5–10 years</option>
                    <option value="10+">10+ years</option>
                  </select>
                </div>

                <Field
                  label="LinkedIn Profile"
                  name="linkedin"
                  value={form.linkedin}
                  onChange={handleChange}
                  placeholder="https://linkedin.com/in/username"
                  type="url"
                />

                <Field
                  label="GitHub / Portfolio (Optional)"
                  name="portfolio"
                  value={form.portfolio}
                  onChange={handleChange}
                  placeholder="https://github.com/username"
                  type="url"
                  required={false}
                />

                <div className="rounded-lg border border-blue-100 bg-blue-50 p-3">
                  <p className="text-xs font-semibold text-blue-800">
                    Mentor Verification
                  </p>

                  <p className="mt-1 text-xs leading-5 text-blue-700">
                    Your professional details will be reviewed by our admin
                    team before mentor access is granted.
                  </p>
                </div>
              </div>
            )}

            {/* SECURITY */}
            <div className="h-px bg-gray-200" />

            <h3 className="text-sm font-bold text-gray-800">
              Security
            </h3>

            <Field
              label="Password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Minimum 8 characters"
              type={showPassword ? "text" : "password"}
            />

            <div>
              <Field
                label="Confirm Password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter your password"
                type={showPassword ? "text" : "password"}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="mt-2 text-xs font-medium text-blue-600"
              >
                {showPassword ? "Hide Passwords" : "Show Passwords"}
              </button>
            </div>

            {/* MESSAGE */}
            {message && (
              <p
                role="alert"
                className={`rounded-lg p-3 text-sm ${
                  messageType === "success"
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {message}
              </p>
            )}

            {/* SUBMIT */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-blue-600 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting
                ? "Registering..."
                : role === "STUDENT"
                  ? "Create Student Account"
                  : "Submit Mentor Application"}
            </button>
          </form>

          {/* FOOTER */}
          <p className="mt-5 shrink-0 text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-blue-600 hover:underline"
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}