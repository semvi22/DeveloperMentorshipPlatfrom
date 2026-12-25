"use client";

import { Client, type IMessage } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { CSSProperties, useEffect, useRef, useState } from "react";
import Editor from "@monaco-editor/react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8081";

type ChatMessage = {
  sender: string;
  text: string;
};

type CallSignal = {
  roomId: string;
  senderId: string;
  type:
    | "ready"
    | "offer"
    | "answer"
    | "candidate"
    | "leave"
    | "end-meeting";
  offer?: RTCSessionDescriptionInit;
  answer?: RTCSessionDescriptionInit;
  candidate?: RTCIceCandidateInit;
};

type CodeExecutionResult = {
  output: string;
  error: string;
  status: string;
};

type MeetingSession = {
  id: number;
  roomId: string;
};

const DEFAULT_CODE = `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello DevMentor!");
    }
}`;

const iceServers: RTCConfiguration = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
  ],
};

const card: CSSProperties = {
  background: "#1f2937",
  padding: "16px",
  borderRadius: "12px",
};

const videoStyle: CSSProperties = {
  width: "100%",
  aspectRatio: "4 / 3",
  objectFit: "cover",
  background: "#080d18",
  borderRadius: "8px",
};

const button = (background: string): CSSProperties => ({
  background,
  color: "white",
  padding: "10px 14px",
  border: "none",
  borderRadius: "7px",
  cursor: "pointer",
});

export default function MeetingPage() {
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);

  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const pendingCandidatesRef = useRef<RTCIceCandidateInit[]>([]);

  const participantIdRef = useRef("");
  const roleRef = useRef("");
  const remoteReadyRef = useRef(false);
  const makingOfferRef = useRef(false);

  const stompClientRef = useRef<Client | null>(null);

  const applyingRemoteCode = useRef(false);
  const codeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [roomId, setRoomId] = useState("");
  const [role, setRole] = useState("");

  const [connected, setConnected] = useState(false);
  const [callConnected, setCallConnected] = useState(false);
  const [copied, setCopied] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [code, setCode] = useState(DEFAULT_CODE);

  const [executionOutput, setExecutionOutput] = useState("");
  const [executionError, setExecutionError] = useState("");
  const [executionStatus, setExecutionStatus] = useState("");
  const [isRunning, setIsRunning] = useState(false);

  const [isEndingMeeting, setIsEndingMeeting] = useState(false);

  const [microphoneOn, setMicrophoneOn] = useState(true);
  const [cameraOn, setCameraOn] = useState(true);

  // Load role and meeting room.
  useEffect(() => {
    const savedRole = (
      localStorage.getItem("role") || ""
    ).toUpperCase();

    setRole(savedRole);
    roleRef.current = savedRole;

    participantIdRef.current = crypto.randomUUID();

    const url = new URL(window.location.href);
    setRoomId(url.searchParams.get("room") || "");
  }, []);

  // Send signaling message.
  const sendCallSignal = (
    signal: Omit<CallSignal, "senderId">
  ) => {
    const client = stompClientRef.current;

    if (!client?.connected) {
      setError("Meeting connection is not ready.");
      return;
    }

    client.publish({
      destination: `/app/call/${signal.roomId}`,
      body: JSON.stringify({
        ...signal,
        senderId: participantIdRef.current,
      }),
    });
  };

  // Stop local camera and microphone.
  const stopLocalMedia = () => {
    streamRef.current?.getTracks().forEach((track) => {
      track.stop();
    });

    streamRef.current = null;
    setStream(null);

    if (localVideoRef.current) {
      localVideoRef.current.pause();
      localVideoRef.current.srcObject = null;
    }

    setMicrophoneOn(true);
    setCameraOn(true);
  };

  // Close peer connection.
  const closePeer = (clearCandidates = true) => {
    const peer = peerConnectionRef.current;

    if (peer) {
      peer.ontrack = null;
      peer.onicecandidate = null;
      peer.onconnectionstatechange = null;
      peer.close();
    }

    peerConnectionRef.current = null;

    if (clearCandidates) {
      pendingCandidatesRef.current = [];
    }

    if (remoteVideoRef.current) {
      remoteVideoRef.current.pause();
      remoteVideoRef.current.srcObject = null;
    }

    makingOfferRef.current = false;
    setCallConnected(false);
  };

  // Create peer connection.
  const createPeerConnection = (
    media: MediaStream,
    clearCandidates = true
  ) => {
    closePeer(clearCandidates);

    const peer = new RTCPeerConnection(iceServers);

    peerConnectionRef.current = peer;

    media.getTracks().forEach((track) => {
      peer.addTrack(track, media);
    });

    peer.ontrack = async (event) => {
      const video = remoteVideoRef.current;
      const remoteStream = event.streams[0];

      if (!video || !remoteStream) return;

      if (video.srcObject !== remoteStream) {
        video.srcObject = remoteStream;
      }

      try {
        await video.play();
      } catch (err) {
        console.error("Remote video playback error:", err);
      }
    };

    peer.onicecandidate = (event) => {
      if (event.candidate) {
        sendCallSignal({
          roomId,
          type: "candidate",
          candidate: event.candidate.toJSON(),
        });
      }
    };

    peer.onconnectionstatechange = () => {
      setCallConnected(
        peer.connectionState === "connected"
      );

      if (peer.connectionState === "failed") {
        setError(
          "Video connection failed. A TURN server may be required."
        );
      }
    };

    return peer;
  };

  // Apply queued ICE candidates.
  const applyPendingCandidates = async (
    peer: RTCPeerConnection
  ) => {
    const candidates = pendingCandidatesRef.current;

    pendingCandidatesRef.current = [];

    for (const candidate of candidates) {
      try {
        await peer.addIceCandidate(candidate);
      } catch (err) {
        console.error("ICE candidate error:", err);
      }
    }
  };

  // Mentor creates offer.
  const makeOffer = async () => {
    const media = streamRef.current;

    if (!media || makingOfferRef.current) return;
    if (!remoteReadyRef.current) return;
    if (!stompClientRef.current?.connected) return;

    makingOfferRef.current = true;

    try {
      closePeer(true);

      const peer = createPeerConnection(media, false);

      const offer = await peer.createOffer();

      await peer.setLocalDescription(offer);

      sendCallSignal({
        roomId,
        type: "offer",
        offer: peer.localDescription ?? offer,
      });

    } catch (err) {
      console.error("Offer creation error:", err);
      setError("Unable to create video call offer.");
      makingOfferRef.current = false;
    }
  };

  // Handle incoming signaling messages.
  const handleCallSignal = async (signal: CallSignal) => {
    if (signal.senderId === participantIdRef.current) {
      return;
    }

    try {
      if (signal.type === "ready") {
        remoteReadyRef.current = true;

        if (
          roleRef.current === "STUDENT" &&
          streamRef.current
        ) {
          sendCallSignal({
            roomId,
            type: "ready",
          });
        }

        if (
          roleRef.current === "MENTOR" &&
          streamRef.current
        ) {
          await makeOffer();
        }

        return;
      }

      if (signal.type === "leave") {
        closePeer(true);
        remoteReadyRef.current = false;
        return;
      }

      // Mentor ended the meeting.
      if (signal.type === "end-meeting") {
        closePeer(true);
        stopLocalMedia();
        remoteReadyRef.current = false;

        if (roleRef.current === "STUDENT") {
          alert("The mentor has ended this meeting.");
          window.location.replace("/student/dashboard");
        }

        return;
      }

      if (signal.type === "offer" && signal.offer) {
        const media = streamRef.current;

        if (!media) return;

        const peer = createPeerConnection(media, false);

        await peer.setRemoteDescription(signal.offer);

        await applyPendingCandidates(peer);

        const answer = await peer.createAnswer();

        await peer.setLocalDescription(answer);

        sendCallSignal({
          roomId,
          type: "answer",
          answer: peer.localDescription ?? answer,
        });

        return;
      }

      const peer = peerConnectionRef.current;

      if (signal.type === "answer" && signal.answer) {
        if (peer?.signalingState !== "have-local-offer") {
          return;
        }

        await peer.setRemoteDescription(signal.answer);

        await applyPendingCandidates(peer);

        makingOfferRef.current = false;

        return;
      }

      if (signal.type === "candidate" && signal.candidate) {
        if (peer?.remoteDescription) {
          await peer.addIceCandidate(signal.candidate);
        } else {
          pendingCandidatesRef.current.push(signal.candidate);
        }
      }

    } catch (err) {
      console.error("WebRTC signaling error:", err);
      setError("Unable to process the video call signal.");
    }
  };

  // WebSocket connection with JWT authentication.
  useEffect(() => {
    if (!roomId) return;

    const token = localStorage.getItem("token");

    if (!token) {
      setError("Please log in before joining the meeting.");
      return;
    }

    const client = new Client({
      webSocketFactory: () =>
        new SockJS(`${API_BASE_URL}/ws`),

      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },

      reconnectDelay: 3000,

      onConnect: () => {
        setConnected(true);
        setError("");

        client.subscribe(
          `/topic/chat/${roomId}`,
          (frame: IMessage) => {
            try {
              const received: ChatMessage = JSON.parse(
                frame.body
              );

              setMessages((previous) => [
                ...previous,
                received,
              ]);
            } catch (err) {
              console.error("Chat error:", err);
            }
          }
        );

        client.subscribe(
          `/topic/meeting/${roomId}/code`,
          (frame: IMessage) => {
            try {
              const received = JSON.parse(frame.body);

              if (typeof received.code === "string") {
                applyingRemoteCode.current = true;

                setCode(received.code);

                if (codeTimerRef.current) {
                  clearTimeout(codeTimerRef.current);
                }

                codeTimerRef.current = setTimeout(() => {
                  applyingRemoteCode.current = false;
                }, 150);
              }
            } catch (err) {
              console.error("Code update error:", err);
            }
          }
        );

        client.subscribe(
          `/topic/call/${roomId}`,
          (frame: IMessage) => {
            try {
              const signal: CallSignal = JSON.parse(
                frame.body
              );

              void handleCallSignal(signal);
            } catch (err) {
              console.error("Call message error:", err);
            }
          }
        );

        if (streamRef.current) {
          sendCallSignal({
            roomId,
            type: "ready",
          });
        }
      },

      onWebSocketClose: () => {
        setConnected(false);
      },

      onStompError: (frame) => {
        console.error(
          "WebSocket error:",
          frame.headers["message"]
        );

        setConnected(false);
        setError("WebSocket connection error.");
      },
    });

    stompClientRef.current = client;

    client.activate();

    return () => {
      setConnected(false);

      if (stompClientRef.current === client) {
        stompClientRef.current = null;
      }

      void client.deactivate();

      if (codeTimerRef.current) {
        clearTimeout(codeTimerRef.current);
      }
    };
  }, [roomId]);

  // Clean up on page exit.
  useEffect(() => {
    return () => {
      peerConnectionRef.current?.close();

      streamRef.current?.getTracks().forEach((track) => {
        track.stop();
      });
    };
  }, []);

  // Create meeting.
  const createMeeting = () => {
    const newRoomId = crypto.randomUUID();

    closePeer(true);

    remoteReadyRef.current = false;

    setRoomId(newRoomId);
    setMessages([]);
    setCode(DEFAULT_CODE);
    setCopied(false);
    setError("");

    setExecutionOutput("");
    setExecutionError("");
    setExecutionStatus("");

    window.history.replaceState(
      {},
      "",
      `${window.location.pathname}?room=${newRoomId}`
    );
  };

  // Copy meeting link.
  const copyMeetingLink = async () => {
    if (!roomId) return;

    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/mentor/meeting?room=${roomId}`
      );

      setCopied(true);
      setError("");

      setTimeout(() => setCopied(false), 2500);
    } catch {
      setError("Unable to copy meeting link.");
    }
  };

  // Send collaborative code updates.
  const sendCodeUpdate = (newCode: string) => {
    if (applyingRemoteCode.current) return;
    if (!stompClientRef.current?.connected) return;

    stompClientRef.current.publish({
      destination: `/app/meeting/${roomId}/code`,
      body: JSON.stringify({
        roomId,
        code: newCode,
      }),
    });
  };

  // Run Java code.
  const runCode = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setExecutionError("Please log in before running code.");
      setExecutionStatus("ERROR");
      return;
    }

    if (!code.trim()) {
      setExecutionError("Please write some Java code first.");
      setExecutionStatus("ERROR");
      return;
    }

    setIsRunning(true);
    setExecutionOutput("");
    setExecutionError("");
    setExecutionStatus("RUNNING");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/code/execute`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            language: "java",
            sourceCode: code,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
          result.error ||
          `Request failed with status ${response.status}.`
        );
      }

      const executionResult =
        result as CodeExecutionResult;

      setExecutionOutput(executionResult.output || "");
      setExecutionError(executionResult.error || "");
      setExecutionStatus(executionResult.status || "UNKNOWN");

    } catch (err) {
      console.error("Code execution error:", err);

      setExecutionError(
        err instanceof Error
          ? err.message
          : "Unable to execute Java code."
      );

      setExecutionStatus("ERROR");

    } finally {
      setIsRunning(false);
    }
  };

  // Send chat message.
  const sendMessage = () => {
    if (!message.trim()) return;

    if (!stompClientRef.current?.connected) {
      setError("Chat is not connected.");
      return;
    }

    stompClientRef.current.publish({
      destination: `/app/chat/${roomId}`,
      body: JSON.stringify({
        roomId,
        sender: role === "MENTOR" ? "Mentor" : "Student",
        text: message.trim(),
      }),
    });

    setMessage("");
    setError("");
  };

  // Start camera.
  const startCamera = async () => {
    if (streamRef.current) return;

    if (!roomId) {
      setError("Open a meeting first.");
      return;
    }

    if (!stompClientRef.current?.connected) {
      setError("Wait until the meeting connection is ready.");
      return;
    }

    if (
      roleRef.current !== "MENTOR" &&
      roleRef.current !== "STUDENT"
    ) {
      setError("Unable to identify your meeting role.");
      return;
    }

    try {
      const media =
        await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });

      streamRef.current = media;
      setStream(media);

      const video = localVideoRef.current;

      if (video) {
        video.srcObject = media;

        try {
          await video.play();
        } catch (err) {
          console.error("Local video playback error:", err);
        }
      }

      setMicrophoneOn(true);
      setCameraOn(true);
      setError("");

      sendCallSignal({
        roomId,
        type: "ready",
      });

      if (
        roleRef.current === "MENTOR" &&
        remoteReadyRef.current
      ) {
        await makeOffer();
      }

    } catch (err) {
      console.error("Camera startup error:", err);

      setError(
        "Unable to start camera or microphone. Check browser permissions."
      );
    }
  };

  // Microphone toggle.
  const toggleMicrophone = () => {
    const media = streamRef.current;
    if (!media) return;

    const next = !microphoneOn;

    media.getAudioTracks().forEach((track) => {
      track.enabled = next;
    });

    setMicrophoneOn(next);
  };

  // Camera toggle.
  const toggleCamera = () => {
    const media = streamRef.current;
    if (!media) return;

    const next = !cameraOn;

    media.getVideoTracks().forEach((track) => {
      track.enabled = next;
    });

    setCameraOn(next);
  };

  // Student leaves their own call.
  const leaveCall = () => {
    if (roleRef.current !== "STUDENT") {
      return;
    }

    if (roomId && stompClientRef.current?.connected) {
      sendCallSignal({
        roomId,
        type: "leave",
      });
    }

    closePeer(true);
    stopLocalMedia();

    remoteReadyRef.current = false;
    setError("");

    window.location.href = "/student/dashboard";
  };

  // Mentor ends meeting for both participants.
  const endMeeting = async () => {
    if (roleRef.current !== "MENTOR") {
      return;
    }

    if (isEndingMeeting) return;

    const token = localStorage.getItem("token");
    const client = stompClientRef.current;

    if (!token) {
      setError("Please log in again.");
      return;
    }

    if (!roomId || !client?.connected) {
      setError("Meeting connection is unavailable.");
      return;
    }

    setIsEndingMeeting(true);
    setError("");

    try {
      // Find the meeting record using its room ID.
      const sessionsResponse = await fetch(
        `${API_BASE_URL}/api/sessions/mentor`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!sessionsResponse.ok) {
        throw new Error("Unable to retrieve mentor meetings.");
      }

      const sessions: MeetingSession[] =
        await sessionsResponse.json();

      const currentSession = sessions.find(
        (session) => session.roomId === roomId
      );

      if (!currentSession) {
        throw new Error("Meeting record not found.");
      }

      // Update PostgreSQL status first.
      const updateResponse = await fetch(
        `${API_BASE_URL}/api/sessions/${currentSession.id}/status?status=COMPLETED`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!updateResponse.ok) {
        const responseText = await updateResponse.text();

        throw new Error(
          responseText || "Unable to complete meeting."
        );
      }

      // Notify student after backend confirms completion.
      if (client.connected) {
        client.publish({
          destination: `/app/call/${roomId}`,
          body: JSON.stringify({
            roomId,
            type: "end-meeting",
            senderId: participantIdRef.current,
          }),
        });
      }

      // Stop mentor's camera, microphone and peer connection.
      closePeer(true);
      stopLocalMedia();

      remoteReadyRef.current = false;

      // Return mentor to dashboard.
      window.location.replace("/mentor/dashboard");

    } catch (err) {
      console.error("End meeting error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to end the meeting."
      );

      setIsEndingMeeting(false);
    }
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#111827",
        color: "white",
        padding: "20px",
      }}
    >
      <h1
        style={{
          textAlign: "center",
          marginBottom: "20px",
        }}
      >
        DevMentor - 1 on 1 Mentorship
      </h1>

      {/* Meeting details */}
      <div style={{ ...card, marginBottom: "16px" }}>
        {!roomId ? (
          role === "MENTOR" ? (
            <button
              onClick={createMeeting}
              style={button("#2563eb")}
            >
              Create Meeting
            </button>
          ) : (
            <p>Open the meeting link shared by your mentor.</p>
          )
        ) : (
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "10px",
            }}
          >
            <span>Meeting ID: {roomId}</span>

            {role === "MENTOR" && (
              <button
                onClick={copyMeetingLink}
                style={button("#2563eb")}
              >
                {copied ? "Link Copied ✓" : "Copy Meeting Link"}
              </button>
            )}
          </div>
        )}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "minmax(0, 1.7fr) minmax(300px, 1fr)",
          gap: "16px",
          alignItems: "start",
        }}
      >
        {/* Code editor */}
        <section>
          <div style={card}>
            <h2 style={{ marginBottom: "10px" }}>
              Java Code Editor
            </h2>

            <p
              style={{
                color: connected ? "#4ade80" : "#f87171",
                marginBottom: "12px",
              }}
            >
              {connected
                ? "● Live collaboration connected"
                : "● Connecting to collaboration..."}
            </p>

            <Editor
              height="450px"
              language="java"
              theme="vs-dark"
              value={code}
              onChange={(value) => {
                const newCode = value || "";

                setCode(newCode);
                sendCodeUpdate(newCode);
              }}
              options={{
                minimap: { enabled: false },
                fontSize: 15,
                automaticLayout: true,
              }}
            />

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginTop: "14px",
                flexWrap: "wrap",
              }}
            >
              <button
                onClick={runCode}
                disabled={isRunning}
                style={{
                  ...button(
                    isRunning ? "#64748b" : "#2563eb"
                  ),
                  cursor: isRunning ? "not-allowed" : "pointer",
                  opacity: isRunning ? 0.7 : 1,
                }}
              >
                {isRunning ? "Running Java..." : "▶ Run Code"}
              </button>

              <span
                style={{
                  color: "#9ca3af",
                  fontSize: "12px",
                }}
              >
                Language: Java
              </span>
            </div>
          </div>

          {/* Code execution output */}
          <div style={{ ...card, marginTop: "16px" }}>
            <h2>Code Execution Output</h2>

            {executionStatus && (
              <p
                style={{
                  marginTop: "10px",
                  marginBottom: "10px",
                  color:
                    executionStatus === "Accepted"
                      ? "#4ade80"
                      : executionStatus === "RUNNING"
                      ? "#fbbf24"
                      : "#f87171",
                  fontWeight: "bold",
                }}
              >
                Status: {executionStatus}
              </p>
            )}

            {!executionStatus && (
              <p
                style={{
                  color: "#9ca3af",
                  marginTop: "10px",
                }}
              >
                Click Run Code to execute your Java program.
              </p>
            )}

            {executionOutput && (
              <div style={{ marginTop: "12px" }}>
                <p
                  style={{
                    color: "#4ade80",
                    fontWeight: "bold",
                    marginBottom: "6px",
                  }}
                >
                  Output
                </p>

                <pre
                  style={{
                    background: "#111827",
                    color: "#4ade80",
                    padding: "12px",
                    borderRadius: "7px",
                    whiteSpace: "pre-wrap",
                    overflowWrap: "anywhere",
                    minHeight: "40px",
                  }}
                >
                  {executionOutput}
                </pre>
              </div>
            )}

            {executionError && (
              <div style={{ marginTop: "12px" }}>
                <p
                  style={{
                    color: "#f87171",
                    fontWeight: "bold",
                    marginBottom: "6px",
                  }}
                >
                  Error
                </p>

                <pre
                  style={{
                    background: "#111827",
                    color: "#fca5a5",
                    padding: "12px",
                    borderRadius: "7px",
                    whiteSpace: "pre-wrap",
                    overflowWrap: "anywhere",
                  }}
                >
                  {executionError}
                </pre>
              </div>
            )}
          </div>
        </section>

        {/* Video and chat */}
        <section
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "16px",
          }}
        >
          <div style={card}>
            <h2 style={{ marginBottom: "12px" }}>
              Video Meeting
            </h2>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "10px",
              }}
            >
              <div>
                <p
                  style={{
                    fontSize: "13px",
                    marginBottom: "6px",
                  }}
                >
                  {role === "MENTOR"
                    ? "Mentor (You)"
                    : "Student (You)"}
                </p>

                <video
                  ref={localVideoRef}
                  autoPlay
                  muted
                  playsInline
                  style={videoStyle}
                />
              </div>

              <div>
                <p
                  style={{
                    fontSize: "13px",
                    marginBottom: "6px",
                  }}
                >
                  Other Participant
                </p>

                <video
                  ref={remoteVideoRef}
                  autoPlay
                  playsInline
                  style={videoStyle}
                />
              </div>
            </div>

            <p
              style={{
                color: callConnected
                  ? "#4ade80"
                  : "#fbbf24",
                fontSize: "13px",
                marginTop: "12px",
              }}
            >
              {callConnected
                ? "● Video and audio connection established."
                : stream
                ? "● Waiting for the other participant..."
                : "● Start your camera to join the call."}
            </p>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "8px",
                marginTop: "14px",
              }}
            >
              {!stream ? (
                <button
                  onClick={startCamera}
                  style={button("#2563eb")}
                >
                  Start Camera
                </button>
              ) : (
                <>
                  <button
                    onClick={toggleMicrophone}
                    style={button(
                      microphoneOn ? "#374151" : "#b45309"
                    )}
                  >
                    {microphoneOn ? "Mute Mic" : "Unmute Mic"}
                  </button>

                  <button
                    onClick={toggleCamera}
                    style={button(
                      cameraOn ? "#374151" : "#b45309"
                    )}
                  >
                    {cameraOn
                      ? "Turn Camera Off"
                      : "Turn Camera On"}
                  </button>

                  {role === "STUDENT" && (
                    <button
                      onClick={leaveCall}
                      style={button("#b45309")}
                    >
                      Leave Call
                    </button>
                  )}

                  {role === "MENTOR" && (
                    <button
                      onClick={endMeeting}
                      disabled={isEndingMeeting}
                      style={{
                        ...button("#dc2626"),
                        opacity: isEndingMeeting ? 0.6 : 1,
                        cursor: isEndingMeeting
                          ? "not-allowed"
                          : "pointer",
                      }}
                    >
                      {isEndingMeeting
                        ? "Ending Meeting..."
                        : "End Meeting"}
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Chat */}
          <div style={card}>
            <h2>Meeting Chat</h2>

            <div
              style={{
                height: "190px",
                overflowY: "auto",
                background: "#111827",
                padding: "10px",
                borderRadius: "8px",
                margin: "12px 0",
              }}
            >
              {messages.length === 0 ? (
                <p
                  style={{
                    color: "#9ca3af",
                    fontSize: "13px",
                  }}
                >
                  No messages yet. Start the conversation.
                </p>
              ) : (
                messages.map((msg, index) => (
                  <div
                    key={index}
                    style={{
                      marginBottom: "10px",
                      overflowWrap: "anywhere",
                    }}
                  >
                    <strong style={{ color: "#93c5fd" }}>
                      {msg.sender}:
                    </strong>{" "}
                    {msg.text}
                  </div>
                ))
              )}
            </div>

            <div
              style={{
                display: "flex",
                gap: "8px",
              }}
            >
              <input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    sendMessage();
                  }
                }}
                placeholder="Type a message..."
                style={{
                  flex: 1,
                  minWidth: 0,
                  padding: "11px",
                  borderRadius: "7px",
                  border: "1px solid #4b5563",
                  background: "#f9fafb",
                  color: "#111827",
                }}
              />

              <button
                onClick={sendMessage}
                style={button("#2563eb")}
              >
                Send
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Error message */}
      {error && (
        <p
          style={{
            color: "#f87171",
            marginTop: "14px",
            background: "#1f2937",
            padding: "10px",
            borderRadius: "7px",
          }}
        >
          {error}
        </p>
      )}
    </main>
  );
}