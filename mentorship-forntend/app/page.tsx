import Link from "next/link";

const features = [
  {
    number: "01",
    title: "Find a Mentor",
    description:
      "Connect with experienced developers and get guidance on your learning journey.",
    icon: "👨‍💻",
  },
  {
    number: "02",
    title: "Live Meetings",
    description:
      "Discuss technical problems and learn through interactive meetings.",
    icon: "📹",
  },
  {
    number: "03",
    title: "Collaborative Coding",
    description:
      "Practice coding and work through programming challenges together.",
    icon: "💻",
  },
  {
    number: "04",
    title: "Grow Your Skills",
    description:
      "Improve your technical knowledge with practical mentorship.",
    icon: "🚀",
  },
];

const steps = [
  {
    number: "01",
    title: "Create an Account",
    description: "Sign up as a student or apply to become a mentor.",
    icon: "👤",
  },
  {
    number: "02",
    title: "Connect with Mentors",
    description: "Explore mentorship opportunities and connect with developers.",
    icon: "🤝",
  },
  {
    number: "03",
    title: "Start Learning",
    description: "Join meetings, collaborate and improve your coding skills.",
    icon: "🎯",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#F7F8FA] text-[#263445]">

      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#356AC3] font-bold text-white">
              DM
            </span>
            <span className="text-xl font-bold">DevMentor</span>
          </Link>

          <div className="hidden items-center gap-8 text-sm text-gray-600 md:flex">
            <a href="#home" className="hover:text-[#356AC3]">Home</a>
            <a href="#features" className="hover:text-[#356AC3]">Features</a>
            <a href="#how-it-works" className="hover:text-[#356AC3]">How It Works</a>
            <a href="#about" className="hover:text-[#356AC3]">About</a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-3 py-2 text-sm font-medium text-gray-700 hover:text-[#356AC3]"
            >
              Login
            </Link>

            <Link
              href="/signup"
              className="rounded-lg bg-[#356AC3] px-5 py-2.5 text-sm font-semibold text-white transition duration-200 hover:bg-[#2858A5] hover:-translate-y-0.5"
            >
              Sign Up
            </Link>
          </div>

        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="px-6 py-20 md:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-16 md:grid-cols-2">

          <div>
            <p className="mb-5 text-sm font-semibold uppercase tracking-wider text-[#356AC3]">
              Welcome to DevMentor
            </p>

            <h1 className="max-w-xl text-4xl font-bold leading-tight tracking-tight md:text-5xl">
              Learn, Connect and Grow with the Right Mentor.
            </h1>

            <p className="mt-6 max-w-lg text-base leading-8 text-gray-600">
              Improve your development skills through personal mentorship,
              live meetings and collaborative coding.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/signup"
                className="rounded-lg bg-[#356AC3] px-6 py-3 font-semibold text-white transition duration-200 hover:-translate-y-1 hover:bg-[#2858A5]"
              >
                Get Started →
              </Link>

              <Link
                href="/login"
                className="rounded-lg border border-gray-300 bg-white px-6 py-3 font-semibold text-gray-700 transition hover:border-[#356AC3] hover:text-[#356AC3]"
              >
                Login
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap gap-6 text-sm text-gray-500">
              <span>✓ Personal Guidance</span>
              <span>✓ Live Collaboration</span>
            </div>
          </div>

          {/* Right Side Illustration */}
          <div className="hidden flex-col justify-between overflow-hidden rounded-3xl bg-linear-to-br from-blue-600 to-purple-400 p-10 text-white shadow-sm md:flex">

            <div className="flex items-center justify-between border-b border-white/30 pb-5">
              <div>
                <p className="text-sm text-white/80">Your Learning Space</p>
                <h2 className="mt-1 text-xl font-bold">Welcome to DevMentor</h2>
              </div>

              <span className="rounded-lg bg-white/90 px-3 py-2 text-sm font-medium text-[#356AC3]">
                DM
              </span>
            </div>

            <div className="mt-7 space-y-4">

              <div className="flex items-center gap-4 rounded-xl bg-[#F7F9FC] p-5 transition duration-200 hover:translate-x-1">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 text-2xl">
                  🎓
                </div>
                <div>
                  <h3 className="font-semibold text-[#263445]">Mentor Guidance</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Learn from experienced developers.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-xl bg-[#F7F9FC] p-5 transition duration-200 hover:translate-x-1">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 text-2xl">
                  📹
                </div>
                <div>
                  <h3 className="font-semibold text-[#263445]">Live Meetings</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Connect and discuss your ideas.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-xl bg-[#F7F9FC] p-5 transition duration-200 hover:translate-x-1">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 text-2xl">
                  💻
                </div>
                <div>
                  <h3 className="font-semibold text-[#263445]">Coding Together</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Practice and solve problems together.
                  </p>
                </div>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-y border-gray-200 bg-white px-6 py-20">
        <div className="mx-auto max-w-7xl">

          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wider text-[#356AC3]">
              Features
            </p>

            <h2 className="mt-3 text-3xl font-bold">
              Everything You Need to Grow
            </h2>

            <p className="mt-4 leading-7 text-gray-600">
              A space designed to make technical learning more interactive
              and effective.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <div
                key={feature.number}
                className="rounded-xl border border-gray-200 bg-[#F7F8FA] p-6 transition duration-200 hover:-translate-y-2 hover:border-blue-300 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className="text-3xl">{feature.icon}</span>
                  <span className="text-sm font-medium text-[#356AC3]">
                    {feature.number}
                  </span>
                </div>

                <h3 className="mt-6 text-lg font-bold">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="px-6 py-20">
        <div className="mx-auto max-w-7xl">

          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-[#356AC3]">
              Simple Process
            </p>

            <h2 className="mt-3 text-3xl font-bold">
              How DevMentor Works
            </h2>

            <p className="mx-auto mt-4 max-w-xl leading-7 text-gray-600">
              Start your mentorship journey in three simple steps.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {steps.map((step) => (
              <div
                key={step.number}
                className="rounded-xl border border-gray-200 bg-white p-8 text-center transition duration-200 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-3xl">
                  {step.icon}
                </div>

                <p className="mt-5 text-sm font-semibold text-[#356AC3]">
                  STEP {step.number}
                </p>

                <h3 className="mt-2 text-xl font-bold">{step.title}</h3>

                <p className="mt-3 text-sm leading-7 text-gray-600">
                  {step.description}
                </p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* For Students and Mentors */}
      <section className="border-y border-gray-200 bg-white px-6 py-20">
        <div className="mx-auto max-w-7xl">

          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-[#356AC3]">
              Our Community
            </p>
            <h2 className="mt-3 text-3xl font-bold">
              Built for Students and Mentors
            </h2>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-2">

            <div className="rounded-2xl border border-gray-200 bg-[#F7F8FA] p-8 transition hover:border-blue-300">
              <span className="text-4xl">🎓</span>
              <h3 className="mt-5 text-2xl font-bold">For Students</h3>
              <p className="mt-3 leading-7 text-gray-600">
                Find experienced mentors, discuss technical challenges,
                attend meetings and improve your development skills.
              </p>
              <Link
                href="/signup"
                className="mt-6 inline-block font-semibold text-[#356AC3] hover:underline"
              >
                Join as a Student →
              </Link>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-[#F7F8FA] p-8 transition hover:border-blue-300">
              <span className="text-4xl">👨‍💻</span>
              <h3 className="mt-5 text-2xl font-bold">For Mentors</h3>
              <p className="mt-3 leading-7 text-gray-600">
                Share your technical knowledge, guide students,
                create meetings and support their learning journey.
              </p>
              <Link
                href="/signup"
                className="mt-6 inline-block font-semibold text-[#356AC3] hover:underline"
              >
                Join as a Mentor →
              </Link>
            </div>

          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="px-6 py-20">
        <div className="mx-auto max-w-5xl rounded-2xl border border-blue-100 bg-[#EAF1FC] px-8 py-14 text-center md:px-16">

          <p className="text-sm font-semibold uppercase tracking-wider text-[#356AC3]">
            About Us
          </p>

          <h2 className="mt-4 text-3xl font-bold">
            Your Journey Towards Better Development Starts Here
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-8 text-gray-600">
            DevMentor connects students with developer mentors to make
            learning more practical through guidance, meetings and
            collaborative coding.
          </p>

          <Link
            href="/signup"
            className="mt-8 inline-block rounded-lg bg-[#356AC3] px-7 py-3 font-semibold text-white transition hover:-translate-y-1 hover:bg-[#2858A5]"
          >
            Join DevMentor →
          </Link>

        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white px-6 py-7">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-sm text-gray-500 md:flex-row">

          <p>© 2026 DevMentor. All rights reserved.</p>

          <div className="flex items-center gap-6">
            <p>Learn. Connect. Grow.</p>
            <a
              href="#home"
              className="font-medium text-[#356AC3] transition hover:underline"
            >
              Back to Top ↑
            </a>
          </div>

        </div>
      </footer>

    </main>
  );
}