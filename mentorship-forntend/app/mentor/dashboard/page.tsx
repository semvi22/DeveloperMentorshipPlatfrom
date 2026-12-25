"use client";

import { useEffect, useState } from "react";

const API =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8081";

type MentorProfile = {
  id: number;
  name: string;
  email: string;
  company: string | null;
  jobTitle: string | null;
  experience: string | null;
  portfolio: string | null;
  linkedin: string | null;
  introduction: string | null;
};

type Meeting = {
  id: number;
  roomId: string;
  title: string;
  mentorEmail: string;
  studentEmail: string;
  startTime: string;
  durationMinutes: number;
  status: string;
};

type StudentFollower = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  collegeName: string | null;
  github: string | null;
  linkedin: string | null;
};

const menu = [
  { id: "overview", label: "Overview", icon: "⌂" },
  { id: "profile", label: "My Profile", icon: "♙" },
  { id: "followers", label: "My Followers", icon: "♧" },
  { id: "meetings", label: "My Meetings", icon: "▣" },
  { id: "activity", label: "Activity & History", icon: "◷" },
];

export default function MentorDashboard() {
  const [active, setActive] = useState("overview");

  const [profile, setProfile] = useState<MentorProfile | null>(null);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [followers, setFollowers] = useState<StudentFollower[]>([]);

  const [loadingProfile, setLoadingProfile] = useState(true);
  const [loadingMeetings, setLoadingMeetings] = useState(true);

  const [profileError, setProfileError] = useState("");
  const [meetingError, setMeetingError] = useState("");
  const [followerError, setFollowerError] = useState("");

  const [showSchedule, setShowSchedule] = useState(false);
  const [studentEmail, setStudentEmail] = useState("");
  const [meetingTitle, setMeetingTitle] = useState("");
  const [startTime, setStartTime] = useState("");
  const [duration, setDuration] = useState("30");

  const [savingMeeting, setSavingMeeting] = useState(false);
  const [scheduleMessage, setScheduleMessage] = useState("");

  const getToken = () => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("token");
  };

  const getHeaders = () => ({
    Authorization: `Bearer ${getToken()}`,
    "Content-Type": "application/json",
  });

  // Load mentor profile
  const fetchProfile = async () => {
    const token = getToken();

    if (!token) {
      setProfileError("Please log in again.");
      setLoadingProfile(false);
      return;
    }

    try {
      const response = await fetch(
        `${API}/api/mentor/profile`,
        { headers: getHeaders() }
      );

      if (!response.ok) {
        throw new Error(`Profile request failed (${response.status})`);
      }

      const data: MentorProfile = await response.json();

      setProfile(data);
      setProfileError("");
    } catch (error) {
      console.error(error);
      setProfileError("Unable to load mentor profile.");
    } finally {
      setLoadingProfile(false);
    }
  };

  // Load mentor meetings
  const fetchMeetings = async () => {
    const token = getToken();

    if (!token) {
      setMeetingError("Please log in again.");
      setLoadingMeetings(false);
      return;
    }

    try {
      const response = await fetch(
        `${API}/api/sessions/mentor`,
        { headers: getHeaders() }
      );

      if (!response.ok) {
        throw new Error(`Meeting request failed (${response.status})`);
      }

      const data: Meeting[] = await response.json();

      setMeetings(data);
      setMeetingError("");
    } catch (error) {
      console.error(error);
      setMeetingError("Unable to load your meetings.");
    } finally {
      setLoadingMeetings(false);
    }
  };

  // Load students following this mentor
  const fetchFollowers = async () => {
    const token = getToken();

    if (!token) {
      setFollowerError("Please log in again.");
      return;
    }

    try {
      const response = await fetch(
        `${API}/api/mentor/followers`,
        { headers: getHeaders() }
      );

      if (!response.ok) {
        throw new Error(`Followers request failed (${response.status})`);
      }

      const data: StudentFollower[] = await response.json();

      setFollowers(data);
      setFollowerError("");
    } catch (error) {
      console.error(error);
      setFollowerError("Unable to load your followers.");
    }
  };

  // Initial loading and automatic refresh
  useEffect(() => {
    fetchProfile();
    fetchMeetings();
    fetchFollowers();

    const interval = window.setInterval(() => {
      fetchMeetings();
      fetchFollowers();
    }, 10000);

    return () => window.clearInterval(interval);
  }, []);

  // Schedule a meeting
  const scheduleMeeting = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const token = getToken();

    if (!token) {
      setScheduleMessage("Please log in again.");
      return;
    }

    setSavingMeeting(true);
    setScheduleMessage("");

    try {
      const response = await fetch(
        `${API}/api/sessions/schedule`,
        {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify({
            title: meetingTitle,
            studentEmail: studentEmail,
            startTime: startTime,
            durationMinutes: Number(duration),
          }),
        }
      );

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Unable to schedule meeting.");
      }

      setScheduleMessage("Meeting scheduled successfully!");

      setMeetingTitle("");
      setStudentEmail("");
      setStartTime("");
      setDuration("30");
      setShowSchedule(false);

      await fetchMeetings();
    } catch (error) {
      setScheduleMessage(
        error instanceof Error
          ? error.message
          : "Unable to schedule meeting."
      );
    } finally {
      setSavingMeeting(false);
    }
  };

  const joinMeeting = (roomId: string) => {
    window.location.href =
      `/mentor/meeting?room=${encodeURIComponent(roomId)}`;
  };

  const formatDate = (value: string) =>
    new Date(value).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  // Reusable meeting card
  const meetingCard = (meeting: Meeting) => (
    <div
      key={meeting.id}
      className="rounded-xl border border-[#e8e7df] bg-white p-5"
    >
      <span className="text-xs font-bold text-[#3269c8]">
        {meeting.status}
      </span>

      <h3 className="mt-2 font-bold">{meeting.title}</h3>

      <p className="mt-2 text-sm text-slate-500">
        Student: {meeting.studentEmail}
      </p>

      <p className="mt-1 text-sm text-slate-500">
        Date: {formatDate(meeting.startTime)}
      </p>

      <p className="mt-1 text-sm text-slate-500">
        Duration: {meeting.durationMinutes} minutes
      </p>

      {meeting.status === "ONGOING" && (
        <button
          onClick={() => joinMeeting(meeting.roomId)}
          className="mt-4 rounded-lg bg-[#3269c8] px-4 py-2 text-sm font-semibold text-white"
        >
          Join Meeting →
        </button>
      )}

      {meeting.status === "SCHEDULED" && (
        <p className="mt-3 text-xs text-amber-600">
          Waiting for scheduled time
        </p>
      )}

      {meeting.status === "COMPLETED" && (
        <p className="mt-3 text-xs text-green-600">
          Meeting completed
        </p>
      )}

      {meeting.status === "CANCELLED" && (
        <p className="mt-3 text-xs text-red-500">
          Meeting cancelled
        </p>
      )}
    </div>
  );

  const upcomingMeetings = meetings.filter(
    (meeting) => meeting.status === "SCHEDULED"
  );

  const completedMeetings = meetings.filter(
    (meeting) => meeting.status === "COMPLETED"
  );

  return (
    <div className="min-h-screen bg-[#f8f8f4] text-[#26364b] md:flex">

      {/* Sidebar */}
      <aside className="bg-[#f0efe7] md:min-h-screen md:w-64">
        <div className="flex items-center gap-3 border-b border-[#deded5] p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#3269c8] font-bold text-white">
            DM
          </div>

          <span className="text-xl font-bold">DevMentor</span>
        </div>

        <div className="m-4 flex items-center gap-3 rounded-xl bg-white p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#3269c8] font-bold text-white">
            {profile?.name?.charAt(0).toUpperCase() || "M"}
          </div>

          <div className="min-w-0">
            <p className="truncate font-semibold">
              {profile?.name || "Mentor"}
            </p>

            <p className="text-xs text-slate-500">
              Mentor Account
            </p>
          </div>
        </div>

        <p className="px-5 pb-2 pt-3 text-xs font-bold uppercase tracking-wider text-slate-500">
          Main Menu
        </p>

        <nav className="flex gap-1 overflow-x-auto px-3 pb-4 md:flex-col">
          {menu.map((item) => (
            <button
              key={item.id}
              onClick={() => setActive(item.id)}
              className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold ${
                active === item.id
                  ? "bg-[#3269c8] text-white shadow-sm"
                  : "text-[#43536a] hover:bg-white"
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="mx-4 mt-2 rounded-xl bg-linear-to-r from-[#3269c8] to-[#8a82c8] p-4 text-white">
          <p className="font-bold">DevMentor</p>
          <p className="mt-1 text-xs text-blue-50">
            Learn. Connect. Grow.
          </p>
        </div>
      </aside>

      {/* Main content */}
      <main className="min-w-0 flex-1 p-5 md:p-8">
        <header className="mb-7">
          <p className="text-sm text-slate-500">Mentor Workspace</p>

          <h1 className="mt-1 text-2xl font-bold">
            {menu.find((item) => item.id === active)?.label}
          </h1>
        </header>

        {/* Overview */}
        {active === "overview" && (
          <div className="space-y-5">

            {/* Welcome banner */}
            <section className="relative overflow-hidden rounded-2xl bg-linear-to-r from-[#dceafa] to-[#e9e8fa] px-7 py-7 md:px-9 md:py-8">
              <div className="relative z-10 max-w-2xl">
                <p className="text-xs font-bold tracking-widest text-[#3269c8]">
                  YOUR MENTOR WORKSPACE
                </p>

                <h2 className="mt-2 text-2xl font-bold text-[#26364b] md:text-3xl">
                  Welcome Back, {profile?.name || "Mentor"}!
                </h2>

                <p className="mt-2 text-sm text-slate-600">
                  Manage your students, schedule sessions and track your mentoring activity.
                </p>

                <button
                  onClick={() => {
                    setActive("meetings");
                    setShowSchedule(true);
                  }}
                  className="mt-4 rounded-lg bg-[#3269c8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  + Schedule Meeting
                </button>
              </div>

              <div className="absolute -right-10 -top-16 h-52 w-52 rounded-full bg-white/30" />
              <div className="absolute -bottom-24 right-36 h-52 w-52 rounded-full bg-blue-300/20" />
            </section>

            {/* Statistics */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                {
                  label: "My Followers",
                  value: followers.length,
                  icon: "♧",
                },
                {
                  label: "Upcoming Meetings",
                  value: upcomingMeetings.length,
                  icon: "▣",
                },
                {
                  label: "Completed Meetings",
                  value: completedMeetings.length,
                  icon: "✓",
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between rounded-xl border border-[#e8e7df] bg-white px-5 py-4 shadow-sm"
                >
                  <div>
                    <p className="text-sm text-slate-500">
                      {item.label}
                    </p>

                    <p className="mt-2 text-3xl font-bold text-[#26364b]">
                      {item.value}
                    </p>
                  </div>

                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-xl text-[#3269c8]">
                    {item.icon}
                  </span>
                </div>
              ))}
            </section>

            {/* Main overview content */}
            <section className="grid grid-cols-1 items-start gap-5 xl:grid-cols-3">

              {/* Left column */}
              <div className="space-y-5 xl:col-span-2">

                {/* Upcoming meetings */}
                <div className="rounded-xl border border-[#e8e7df] bg-white p-5 shadow-sm">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-bold text-[#26364b]">
                      Upcoming Meetings
                    </h2>

                    <button
                      onClick={() => setActive("meetings")}
                      className="text-sm font-semibold text-[#3269c8] hover:underline"
                    >
                      View All →
                    </button>
                  </div>

                  {loadingMeetings ? (
                    <p className="py-5 text-sm text-slate-500">
                      Loading meetings...
                    </p>
                  ) : meetingError ? (
                    <p className="py-5 text-sm text-red-500">
                      {meetingError}
                    </p>
                  ) : upcomingMeetings.length === 0 ? (
                    <div className="rounded-lg bg-[#f8f8f4] px-4 py-6 text-center">
                      <p className="text-2xl">▣</p>

                      <p className="mt-2 text-sm font-semibold text-[#26364b]">
                        No upcoming meetings
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Your scheduled meetings will appear here.
                      </p>

                      <button
                        onClick={() => {
                          setActive("meetings");
                          setShowSchedule(true);
                        }}
                        className="mt-3 text-sm font-semibold text-[#3269c8] hover:underline"
                      >
                        Schedule your first meeting →
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {upcomingMeetings.slice(0, 3).map(meetingCard)}
                    </div>
                  )}
                </div>

                {/* Recent activity */}
                <div className="rounded-xl border border-[#e8e7df] bg-white p-5 shadow-sm">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-bold text-[#26364b]">
                      Recent Meeting Activity
                    </h2>

                    <button
                      onClick={() => setActive("activity")}
                      className="text-sm font-semibold text-[#3269c8] hover:underline"
                    >
                      View History →
                    </button>
                  </div>

                  {loadingMeetings ? (
                    <p className="text-sm text-slate-500">
                      Loading activity...
                    </p>
                  ) : meetings.length === 0 ? (
                    <p className="rounded-lg bg-[#f8f8f4] p-5 text-center text-sm text-slate-500">
                      No meeting activity available yet.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      {[...meetings]
                        .sort(
                          (a, b) =>
                            new Date(b.startTime).getTime() -
                            new Date(a.startTime).getTime()
                        )
                        .slice(0, 4)
                        .map((meeting) => (
                          <div
                            key={meeting.id}
                            className="rounded-lg border border-slate-100 bg-[#fafaf8] p-4"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-sm font-semibold text-[#26364b]">
                                {meeting.title}
                              </p>

                              <span className="shrink-0 rounded-full bg-blue-50 px-2 py-1 text-xs font-semibold text-[#3269c8]">
                                {meeting.status}
                              </span>
                            </div>

                            <p className="mt-3 text-xs text-slate-500">
                              Student: {meeting.studentEmail}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              {formatDate(meeting.startTime)}
                            </p>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Right column */}
              <div className="space-y-5">

                {/* Profile summary */}
                <div className="rounded-xl border border-[#e8e7df] bg-white p-5 shadow-sm">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-bold text-[#26364b]">
                      My Profile
                    </h2>

                    <button
                      onClick={() => setActive("profile")}
                      className="text-sm font-semibold text-[#3269c8] hover:underline"
                    >
                      View →
                    </button>
                  </div>

                  {loadingProfile ? (
                    <p className="text-sm text-slate-500">
                      Loading profile...
                    </p>
                  ) : profileError ? (
                    <p className="text-sm text-red-500">
                      {profileError}
                    </p>
                  ) : profile ? (
                    <>
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#3269c8] text-lg font-bold text-white">
                          {profile.name?.charAt(0).toUpperCase() || "M"}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate font-bold text-[#26364b]">
                            {profile.name}
                          </p>

                          <p className="text-xs text-slate-500">
                            {profile.jobTitle || "Mentor"}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 space-y-3 border-t border-slate-100 pt-4 text-sm">
                        <div>
                          <p className="text-xs text-slate-500">
                            Company
                          </p>

                          <p className="mt-1 font-medium text-[#26364b]">
                            {profile.company || "Not provided"}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-slate-500">
                            Experience
                          </p>

                          <p className="mt-1 font-medium text-[#26364b]">
                            {profile.experience || "Not provided"}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-slate-500">
                            Email
                          </p>

                          <p className="mt-1 break-all font-medium text-[#26364b]">
                            {profile.email}
                          </p>
                        </div>
                      </div>
                    </>
                  ) : null}
                </div>

                {/* Quick actions */}
                <div className="rounded-xl border border-[#e8e7df] bg-white p-5 shadow-sm">
                  <h2 className="mb-4 font-bold text-[#26364b]">
                    Quick Actions
                  </h2>

                  <div className="space-y-3">
                    <button
                      onClick={() => {
                        setActive("meetings");
                        setShowSchedule(true);
                      }}
                      className="flex w-full items-center gap-3 rounded-lg bg-[#f3f6fc] p-3 text-left text-sm font-semibold text-[#26364b] hover:bg-blue-50"
                    >
                      <span className="text-lg text-[#3269c8]">＋</span>
                      Schedule a Meeting
                    </button>

                    <button
                      onClick={() => setActive("followers")}
                      className="flex w-full items-center gap-3 rounded-lg bg-[#f3f6fc] p-3 text-left text-sm font-semibold text-[#26364b] hover:bg-blue-50"
                    >
                      <span className="text-lg text-[#3269c8]">♧</span>
                      View My Followers
                    </button>

                    <button
                      onClick={() => setActive("activity")}
                      className="flex w-full items-center gap-3 rounded-lg bg-[#f3f6fc] p-3 text-left text-sm font-semibold text-[#26364b] hover:bg-blue-50"
                    >
                      <span className="text-lg text-[#3269c8]">◷</span>
                      View Meeting History
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* Profile */}
        {active === "profile" && (
          <section className="max-w-2xl rounded-xl border border-[#e8e7df] bg-white p-6">
            <h2 className="mb-5 font-bold">My Mentor Profile</h2>

            {loadingProfile ? (
              <p className="text-sm text-slate-500">
                Loading profile...
              </p>
            ) : profileError ? (
              <p className="text-sm text-red-500">
                {profileError}
              </p>
            ) : profile ? (
              <div className="space-y-4">
                {[
                  ["Full Name", profile.name],
                  ["Email", profile.email],
                  ["Company", profile.company],
                  ["Job Title", profile.jobTitle],
                  ["Experience", profile.experience],
                  ["Portfolio", profile.portfolio],
                  ["LinkedIn", profile.linkedin],
                  ["Introduction", profile.introduction],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-sm font-medium">{label}</p>

                    <p className="mt-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
                      {value || "Not provided"}
                    </p>
                  </div>
                ))}
              </div>
            ) : null}
          </section>
        )}

        {/* Followers */}
        {active === "followers" && (
          <section className="rounded-xl border border-[#e8e7df] bg-white p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-[#26364b]">
                  Students Following Me
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Students who follow your mentor profile.
                </p>
              </div>

              <button
                onClick={fetchFollowers}
                className="rounded-lg bg-[#3269c8] px-4 py-2 text-sm font-semibold text-white"
              >
                Refresh
              </button>
            </div>

            <div className="mb-5 rounded-xl bg-[#f3f6fc] p-4">
              <p className="text-sm text-slate-500">
                Total Followers
              </p>

              <p className="mt-1 text-3xl font-bold text-[#3269c8]">
                {followers.length}
              </p>
            </div>

            {followerError ? (
              <p className="mb-4 text-sm text-red-500">
                {followerError}
              </p>
            ) : null}

            {followers.length === 0 ? (
              <div className="rounded-lg bg-[#f8f8f4] p-8 text-center">
                <p className="text-3xl">♧</p>

                <p className="mt-3 font-semibold text-[#26364b]">
                  No followers yet
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Students who follow you will appear here.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {followers.map((student) => (
                  <div
                    key={student.id}
                    className="rounded-xl border border-[#e8e7df] bg-white p-5"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#3269c8] text-lg font-bold text-white">
                        {student.name?.charAt(0).toUpperCase() || "S"}
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate font-bold text-[#26364b]">
                          {student.name}
                        </h3>

                        <p className="text-xs text-slate-500">
                          Student
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 space-y-3 border-t border-slate-100 pt-4 text-sm">
                      <div>
                        <p className="text-xs text-slate-500">Email</p>

                        <p className="mt-1 break-all font-medium">
                          {student.email}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500">Phone</p>

                        <p className="mt-1 font-medium">
                          {student.phone || "Not provided"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500">College</p>

                        <p className="mt-1 font-medium">
                          {student.collegeName || "Not provided"}
                        </p>
                      </div>

                      {student.github && (
                        <a
                          href={student.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block font-semibold text-[#3269c8] hover:underline"
                        >
                          GitHub Profile →
                        </a>
                      )}

                      {student.linkedin && (
                        <a
                          href={student.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block font-semibold text-[#3269c8] hover:underline"
                        >
                          LinkedIn Profile →
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Meetings */}
        {active === "meetings" && (
          <section>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-bold">My Meetings</h2>

              <button
                onClick={() => {
                  setShowSchedule(!showSchedule);
                  setScheduleMessage("");
                }}
                className="rounded-lg bg-[#3269c8] px-4 py-3 text-sm font-semibold text-white"
              >
                + Schedule Meeting
              </button>
            </div>

            {showSchedule && (
              <form
                onSubmit={scheduleMeeting}
                className="mb-6 max-w-xl space-y-4 rounded-xl border border-[#e8e7df] bg-white p-6"
              >
                <h3 className="font-bold">
                  Schedule One-on-One Meeting
                </h3>

                <label className="block text-sm font-medium">
                  Meeting Title

                  <input
                    required
                    value={meetingTitle}
                    onChange={(event) =>
                      setMeetingTitle(event.target.value)
                    }
                    placeholder="Example: Java Mentorship"
                    className="mt-2 w-full rounded-lg border border-slate-300 p-3"
                  />
                </label>

                <label className="block text-sm font-medium">
                  Student Email

                  <input
                    required
                    type="email"
                    value={studentEmail}
                    onChange={(event) =>
                      setStudentEmail(event.target.value)
                    }
                    placeholder="Enter registered student email"
                    className="mt-2 w-full rounded-lg border border-slate-300 p-3"
                  />
                </label>

                <label className="block text-sm font-medium">
                  Meeting Date and Time

                  <input
                    required
                    type="datetime-local"
                    min={
                      new Date(
                        Date.now() -
                          new Date().getTimezoneOffset() * 60000
                      )
                        .toISOString()
                        .slice(0, 16)
                    }
                    value={startTime}
                    onChange={(event) =>
                      setStartTime(event.target.value)
                    }
                    className="mt-2 w-full rounded-lg border border-slate-300 p-3"
                  />
                </label>

                <label className="block text-sm font-medium">
                  Duration

                  <select
                    value={duration}
                    onChange={(event) =>
                      setDuration(event.target.value)
                    }
                    className="mt-2 w-full rounded-lg border border-slate-300 p-3"
                  >
                    <option value="15">15 minutes</option>
                    <option value="30">30 minutes</option>
                    <option value="45">45 minutes</option>
                    <option value="60">60 minutes</option>
                  </select>
                </label>

                <button
                  type="submit"
                  disabled={savingMeeting}
                  className="rounded-lg bg-[#3269c8] px-5 py-3 font-semibold text-white disabled:opacity-50"
                >
                  {savingMeeting ? "Scheduling..." : "Schedule Meeting"}
                </button>

                {scheduleMessage && (
                  <p className="text-sm text-slate-600">
                    {scheduleMessage}
                  </p>
                )}
              </form>
            )}

            {loadingMeetings ? (
              <p className="text-sm text-slate-500">
                Loading meetings...
              </p>
            ) : meetingError ? (
              <p className="text-sm text-red-500">
                {meetingError}
              </p>
            ) : meetings.length === 0 ? (
              <div className="rounded-xl border border-[#e8e7df] bg-white p-6 text-sm text-slate-500">
                No meetings scheduled yet.
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {meetings.map(meetingCard)}
              </div>
            )}
          </section>
        )}

        {/* Activity and history */}
        {active === "activity" && (
          <section className="rounded-xl border border-[#e8e7df] bg-white p-6">
            <h2 className="mb-5 font-bold">
              Meeting Activity & History
            </h2>

            {loadingMeetings ? (
              <p className="text-sm text-slate-500">
                Loading history...
              </p>
            ) : meetingError ? (
              <p className="text-sm text-red-500">
                {meetingError}
              </p>
            ) : meetings.length === 0 ? (
              <p className="text-sm text-slate-500">
                No meeting activity available.
              </p>
            ) : (
              <div className="space-y-3">
                {[...meetings]
                  .sort(
                    (a, b) =>
                      new Date(b.startTime).getTime() -
                      new Date(a.startTime).getTime()
                  )
                  .map(meetingCard)}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}