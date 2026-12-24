"use client";

import { useEffect, useState } from "react";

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

type Mentor = {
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

type StudentProfile = {
  name: string;
  email: string;
  phone: string;
  collegeName: string;
  github: string;
  linkedin: string;
};

const API = "http://localhost:8081";

const menu = [
  { id: "overview", label: "Overview", icon: "⌂" },
  { id: "profile", label: "Profile", icon: "♙" },
  { id: "mentors", label: "Find Mentors", icon: "♧" },
  { id: "meetings", label: "My Meetings", icon: "▣" },
];

export default function StudentDashboard() {
  const [active, setActive] = useState("overview");

  const [following, setFollowing] = useState<number[]>([]);
  const [followActionId, setFollowActionId] = useState<number | null>(null);

  const [profile, setProfile] = useState<StudentProfile>({
    name: "Student",
    email: "",
    phone: "",
    collegeName: "",
    github: "",
    linkedin: "",
  });

  const [saved, setSaved] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileMessage, setProfileMessage] = useState("");

  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [loadingMentors, setLoadingMentors] = useState(true);
  const [mentorError, setMentorError] = useState("");

  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loadingMeetings, setLoadingMeetings] = useState(true);
  const [meetingError, setMeetingError] = useState("");

  // Load profile, mentors, meetings and following list
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      setProfileError("Please log in again.");
      setMentorError("Please log in again.");
      setMeetingError("Please log in again.");
      setLoadingMentors(false);
      setLoadingMeetings(false);
      return;
    }

    const headers = {
      Authorization: `Bearer ${token}`,
    };

    // Fetch student profile
    const fetchProfile = async () => {
      try {
        const response = await fetch(
          `${API}/api/student/profile`,
          { headers }
        );

        if (!response.ok) {
          throw new Error(`Profile loading failed (${response.status})`);
        }

        const data = await response.json();

        setProfile({
          name: data.name || "Student",
          email: data.email || "",
          phone: data.phone || "",
          collegeName: data.collegeName || "",
          github: data.github || "",
          linkedin: data.linkedin || "",
        });

        setProfileError("");
      } catch (error) {
        console.error("Profile fetch error:", error);
        setProfileError("Unable to load saved profile.");
      }
    };

    // Fetch approved mentors
    const fetchMentors = async () => {
      try {
        const response = await fetch(
          `${API}/api/student/approved-mentors`,
          { headers }
        );

        if (!response.ok) {
          throw new Error(`Mentor loading failed (${response.status})`);
        }

        const data: Mentor[] = await response.json();

        setMentors(data);
        setMentorError("");
      } catch (error) {
        console.error("Mentor fetch error:", error);
        setMentorError("Unable to load approved mentors.");
      } finally {
        setLoadingMentors(false);
      }
    };

    // Fetch student's meetings
    const fetchMeetings = async () => {
      try {
        const response = await fetch(
          `${API}/api/sessions/student`,
          { headers }
        );

        if (!response.ok) {
          throw new Error(`Meeting loading failed (${response.status})`);
        }

        const data: Meeting[] = await response.json();

        setMeetings(data);
        setMeetingError("");
      } catch (error) {
        console.error("Meeting fetch error:", error);
        setMeetingError("Unable to load your meetings.");
      } finally {
        setLoadingMeetings(false);
      }
    };

    // Fetch followed mentors from the database
    const fetchFollowing = async () => {
      try {
        const response = await fetch(
          `${API}/api/student/following`,
          { headers }
        );

        if (!response.ok) {
          throw new Error(`Following request failed (${response.status})`);
        }

        const data: Mentor[] = await response.json();

        setFollowing(data.map((mentor) => mentor.id));
      } catch (error) {
        console.error("Following fetch error:", error);
      }
    };

    fetchProfile();
    fetchMentors();
    fetchMeetings();
    fetchFollowing();

    // Refresh dynamic data every 10 seconds
    const interval = window.setInterval(() => {
      fetchMentors();
      fetchMeetings();
      fetchFollowing();
    }, 10000);

    return () => window.clearInterval(interval);
  }, []);

  // Update profile fields
  const updateProfileField = (
    field: keyof StudentProfile,
    value: string
  ) => {
    setProfile((old) => ({
      ...old,
      [field]: value,
    }));

    setSaved(false);
    setProfileMessage("");
    setProfileError("");
  };

  // Save student profile
  const handleProfileSave = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      setProfileError("Please log in again.");
      return;
    }

    setSavingProfile(true);
    setProfileError("");
    setProfileMessage("");

    try {
      const response = await fetch(
        `${API}/api/student/profile`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: profile.name,
            phone: profile.phone,
            collegeName: profile.collegeName,
            github: profile.github,
            linkedin: profile.linkedin,
          }),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Profile update failed.");
      }

      setSaved(true);
      setProfileMessage("Profile updated successfully!");
    } catch (error) {
      console.error("Profile update error:", error);

      setProfileError(
        error instanceof Error
          ? error.message
          : "Unable to update profile."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  // Follow or unfollow mentor through backend
  const toggleFollow = async (mentorId: number) => {
    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please log in again.");
      return;
    }

    if (followActionId !== null) return;

    const isFollowing = following.includes(mentorId);

    setFollowActionId(mentorId);

    try {
      const response = await fetch(
        isFollowing
          ? `${API}/api/student/unfollow/${mentorId}`
          : `${API}/api/student/follow/${mentorId}`,
        {
          method: isFollowing ? "DELETE" : "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Follow action failed.");
      }

      // Update UI only after backend confirms success
      setFollowing((old) =>
        isFollowing
          ? old.filter((id) => id !== mentorId)
          : old.includes(mentorId)
            ? old
            : [...old, mentorId]
      );
    } catch (error) {
      console.error("Follow action error:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Unable to update following status."
      );
    } finally {
      setFollowActionId(null);
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const joinMeeting = (roomId: string) => {
    window.location.href =
      `/mentor/meeting?room=${encodeURIComponent(roomId)}`;
  };

  // Meeting card
  const meetingCard = (meeting: Meeting) => (
    <div
      key={meeting.id}
      className="rounded-xl border border-[#e8e7df] p-4"
    >
      <p className="text-xs font-semibold text-[#3269c8]">
        {meeting.status}
      </p>

      <h3 className="mt-2 font-bold">
        {meeting.title}
      </h3>

      <p className="mt-2 text-sm text-slate-500">
        Mentor: {meeting.mentorEmail}
      </p>

      <p className="mt-2 text-sm text-slate-500">
        Date: {formatDate(meeting.startTime)}
      </p>

      <p className="mt-1 text-sm text-slate-500">
        Duration: {meeting.durationMinutes} minutes
      </p>

      {meeting.status === "SCHEDULED" && (
        <p className="mt-3 text-xs text-amber-600">
          Waiting for scheduled meeting time.
        </p>
      )}

      {meeting.status === "ONGOING" && (
        <button
          onClick={() => joinMeeting(meeting.roomId)}
          className="mt-4 rounded-lg bg-[#3269c8] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Join Meeting →
        </button>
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

  // Mentor card
  const mentorCard = (mentor: Mentor) => {
    const isFollowing = following.includes(mentor.id);
    const isLoading = followActionId === mentor.id;

    return (
      <div
        key={mentor.id}
        className="rounded-xl border border-[#e8e7df] bg-white p-6"
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#e5f0f7] font-bold text-[#3269c8]">
          {mentor.name
            .split(" ")
            .map((part) => part.charAt(0))
            .join("")
            .slice(0, 2)
            .toUpperCase()}
        </div>

        <h2 className="mt-4 font-bold">
          {mentor.name}
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          {mentor.jobTitle || "Mentor"}
        </p>

        {mentor.company && (
          <p className="mt-1 text-sm text-slate-500">
            Company: {mentor.company}
          </p>
        )}

        {mentor.experience && (
          <p className="mt-1 text-sm text-slate-500">
            Experience: {mentor.experience}
          </p>
        )}

        {mentor.introduction && (
          <p className="mt-3 text-sm text-slate-600">
            {mentor.introduction}
          </p>
        )}

        {mentor.linkedin && (
          <a
            href={mentor.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-block text-sm font-semibold text-[#3269c8]"
          >
            LinkedIn Profile ↗
          </a>
        )}

        {mentor.portfolio && (
          <a
            href={mentor.portfolio}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 block text-sm font-semibold text-[#3269c8]"
          >
            View Portfolio ↗
          </a>
        )}

        <button
          onClick={() => toggleFollow(mentor.id)}
          disabled={followActionId !== null}
          className={`mt-5 w-full rounded-lg px-4 py-3 text-sm font-semibold disabled:opacity-50 ${
            isFollowing
              ? "bg-[#e5f0f7] text-[#3269c8]"
              : "bg-[#3269c8] text-white"
          }`}
        >
          {isLoading
            ? "Please wait..."
            : isFollowing
              ? "Following ✓"
              : "Follow Mentor"}
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#f8f8f4] text-[#26364b] md:flex">

      {/* Sidebar */}
      <aside className="bg-[#f0efe7] md:min-h-screen md:w-64">
        <div className="flex items-center gap-3 border-b border-[#deded5] p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#3269c8] font-bold text-white">
            DM
          </div>

          <span className="text-xl font-bold text-[#26364b]">
            DevMentor
          </span>
        </div>

        <div className="m-4 flex items-center gap-3 rounded-xl bg-white p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#3269c8] font-bold text-white">
            {profile.name.charAt(0).toUpperCase()}
          </div>

          <div>
            <p className="font-semibold">{profile.name}</p>
            <p className="text-xs text-slate-500">
              Student Account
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
              className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${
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

      {/* Main */}
      <main className="min-w-0 flex-1 p-5 md:p-8">

        <header className="mb-7">
          <p className="text-sm text-slate-500">
            Student Workspace
          </p>

          <h1 className="mt-1 text-2xl font-bold text-[#26364b]">
            {menu.find((m) => m.id === active)?.label}
          </h1>
        </header>

        {/* Overview */}
        {active === "overview" && (
          <div className="space-y-6">

            <section className="rounded-2xl border border-[#dce8f2] bg-[#e5f0f7] p-6 md:p-8">
              <p className="text-xs font-bold tracking-wider text-[#3269c8]">
                YOUR STUDENT WORKSPACE
              </p>

              <h2 className="mt-2 text-2xl font-bold text-[#26364b]">
                Welcome Back, {profile.name}!
              </h2>

              <p className="mt-2 text-sm text-slate-600">
                Connect with mentors and improve your development skills.
              </p>

              <button
                onClick={() => setActive("mentors")}
                className="mt-5 rounded-lg bg-[#3269c8] px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
              >
                + Find Mentor
              </button>
            </section>

            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {[
                {
                  label: "Available Mentors",
                  value: loadingMentors ? "..." : String(mentors.length),
                  icon: "♧",
                },
                {
                  label: "My Meetings",
                  value: String(meetings.length),
                  icon: "▣",
                },
                {
                  label: "Following",
                  value: String(following.length),
                  icon: "♥",
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-[#e8e7df] bg-white p-5"
                >
                  <div className="flex justify-between text-sm text-slate-500">
                    {item.label}
                    <span className="text-lg text-[#3269c8]">
                      {item.icon}
                    </span>
                  </div>

                  <p className="mt-3 text-3xl font-bold text-[#3269c8]">
                    {item.value}
                  </p>
                </div>
              ))}
            </section>

            <section className="grid gap-5 xl:grid-cols-3">
              <div className="rounded-xl border border-[#e8e7df] bg-white p-5 xl:col-span-2">
                <h2 className="mb-4 font-bold">
                  My Mentorship Sessions
                </h2>

                {loadingMeetings ? (
                  <p className="text-sm text-slate-500">
                    Loading your meetings...
                  </p>
                ) : meetingError ? (
                  <p className="text-sm text-red-500">
                    {meetingError}
                  </p>
                ) : meetings.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    You have no scheduled meetings yet.
                  </p>
                ) : (
                  <div className="grid gap-3 md:grid-cols-2">
                    {meetings.map(meetingCard)}
                  </div>
                )}

                <button
                  onClick={() => setActive("meetings")}
                  className="mt-4 text-sm font-semibold text-[#3269c8]"
                >
                  View all meetings →
                </button>
              </div>

              <div className="rounded-xl border border-[#e8e7df] bg-white p-5">
                <h2 className="mb-4 font-bold">
                  Suggested Mentors
                </h2>

                {loadingMentors ? (
                  <p className="text-sm text-slate-500">
                    Loading mentors...
                  </p>
                ) : mentorError ? (
                  <p className="text-sm text-red-500">
                    {mentorError}
                  </p>
                ) : mentors.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No approved mentors available yet.
                  </p>
                ) : (
                  mentors.slice(0, 3).map((mentor) => (
                    <div
                      key={mentor.id}
                      className="flex items-center gap-3 border-b border-slate-100 py-3 last:border-0"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e5f0f7] text-sm font-bold text-[#3269c8]">
                        {mentor.name
                          .split(" ")
                          .map((part) => part.charAt(0))
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm font-semibold">
                          {mentor.name}
                        </p>

                        <p className="truncate text-xs text-slate-500">
                          {mentor.jobTitle || mentor.company || "Mentor"}
                        </p>
                      </div>
                    </div>
                  ))
                )}

                <button
                  onClick={() => setActive("mentors")}
                  className="mt-3 text-sm font-semibold text-[#3269c8]"
                >
                  View all mentors →
                </button>
              </div>
            </section>
          </div>
        )}

        {/* Profile */}
        {active === "profile" && (
          <section className="max-w-2xl rounded-xl border border-[#e8e7df] bg-white p-6">
            <h2 className="mb-5 font-bold">
              My Student Profile
            </h2>

            <form
              onSubmit={handleProfileSave}
              className="space-y-4"
            >
              <label className="block text-sm font-medium">
                Full Name

                <input
                  required
                  value={profile.name}
                  onChange={(e) =>
                    updateProfileField("name", e.target.value)
                  }
                  className="mt-2 w-full rounded-lg border border-slate-300 p-3"
                />
              </label>

              <label className="block text-sm font-medium">
                Email

                <input
                  type="email"
                  value={profile.email}
                  readOnly
                  className="mt-2 w-full rounded-lg border border-slate-300 bg-slate-100 p-3 text-slate-500"
                />

                <span className="mt-1 block text-xs text-slate-400">
                  Email cannot be changed here.
                </span>
              </label>

              <label className="block text-sm font-medium">
                Phone Number

                <input
                  value={profile.phone}
                  onChange={(e) =>
                    updateProfileField("phone", e.target.value)
                  }
                  className="mt-2 w-full rounded-lg border border-slate-300 p-3"
                  placeholder="Enter phone number"
                />
              </label>

              <label className="block text-sm font-medium">
                College Name

                <input
                  value={profile.collegeName}
                  onChange={(e) =>
                    updateProfileField("collegeName", e.target.value)
                  }
                  className="mt-2 w-full rounded-lg border border-slate-300 p-3"
                  placeholder="Enter college name"
                />
              </label>

              <label className="block text-sm font-medium">
                GitHub Profile

                <input
                  type="url"
                  value={profile.github}
                  onChange={(e) =>
                    updateProfileField("github", e.target.value)
                  }
                  className="mt-2 w-full rounded-lg border border-slate-300 p-3"
                  placeholder="https://github.com/username"
                />
              </label>

              <label className="block text-sm font-medium">
                LinkedIn Profile

                <input
                  type="url"
                  value={profile.linkedin}
                  onChange={(e) =>
                    updateProfileField("linkedin", e.target.value)
                  }
                  className="mt-2 w-full rounded-lg border border-slate-300 p-3"
                  placeholder="https://linkedin.com/in/username"
                />
              </label>

              <button
                type="submit"
                disabled={savingProfile}
                className="rounded-lg bg-[#3269c8] px-5 py-3 font-semibold text-white disabled:opacity-50"
              >
                {savingProfile ? "Saving..." : "Save Changes"}
              </button>

              {saved && (
                <p className="text-sm text-green-600">
                  {profileMessage}
                </p>
              )}

              {profileError && (
                <p className="text-sm text-red-500">
                  {profileError}
                </p>
              )}
            </form>
          </section>
        )}

        {/* Find Mentors */}
        {active === "mentors" && (
          <section>
            <h2 className="mb-5 font-bold">
              Approved Mentors
            </h2>

            {loadingMentors ? (
              <p className="text-sm text-slate-500">
                Loading approved mentors...
              </p>
            ) : mentorError ? (
              <p className="text-sm text-red-500">
                {mentorError}
              </p>
            ) : mentors.length === 0 ? (
              <p className="rounded-xl border border-[#e8e7df] bg-white p-6 text-sm text-slate-500">
                No approved mentors are available right now.
              </p>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {mentors.map(mentorCard)}
              </div>
            )}
          </section>
        )}

        {/* Meetings */}
        {active === "meetings" && (
          <section className="rounded-xl border border-[#e8e7df] bg-white p-6">
            <h2 className="mb-5 font-bold">
              My Meetings
            </h2>

            {loadingMeetings ? (
              <p className="text-sm text-slate-500">
                Loading your meetings...
              </p>
            ) : meetingError ? (
              <p className="text-sm text-red-500">
                {meetingError}
              </p>
            ) : meetings.length === 0 ? (
              <p className="text-sm text-slate-500">
                No meetings found.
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