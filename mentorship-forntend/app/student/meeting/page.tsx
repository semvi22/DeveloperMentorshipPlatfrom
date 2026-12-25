"use client";

import { useEffect, useState } from "react";

const API =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8081";

export default function StudentMeetingPage() {
  const [meetings, setMeetings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMeetings = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setError("Please log in first.");
          return;
        }

        const response = await fetch(
          `${API}/api/sessions/student`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Unable to fetch meetings.");
        }

        const data = await response.json();
        setMeetings(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMeetings();
  }, []);

  if (loading) return <p>Loading meetings...</p>;

  if (error) return <p>{error}</p>;

  return (
    <main className="min-h-screen bg-slate-100 p-8 text-slate-900">
      <h1 className="mb-6 text-3xl font-bold">My Meetings</h1>

      {meetings.length === 0 ? (
        <p>No meetings scheduled yet.</p>
      ) : (
        meetings.map((meeting) => (
          <div
            key={meeting.id}
            className="mb-4 rounded-xl bg-white p-6 shadow"
          >
            <h2 className="text-xl font-semibold">{meeting.title}</h2>
            <p>Mentor: {meeting.mentorEmail}</p>
            <p>Status: {meeting.status}</p>
            <p>Duration: {meeting.durationMinutes} minutes</p>
          </div>
        ))
      )}
    </main>
  );
}