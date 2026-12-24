package com.mentorship.backend.controller;

import java.security.Principal;
import java.util.Map;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Controller;

import com.mentorship.backend.entity.Session;
import com.mentorship.backend.repository.SessionRepository;

@Controller
public class VideoCallController {

    private final SimpMessagingTemplate messagingTemplate;
    private final SessionRepository sessionRepository;

    public VideoCallController(
            SimpMessagingTemplate messagingTemplate,
            SessionRepository sessionRepository) {

        this.messagingTemplate = messagingTemplate;
        this.sessionRepository = sessionRepository;
    }

    @MessageMapping("/call/{roomId}")
    public void handleCallMessage(
            @Payload Map<String, Object> message,
            Principal principal) {

        if (principal == null) {
            throw new AccessDeniedException("Login required");
        }

        String email = principal.getName();

        String roomId = (String) message.get("roomId");

        if (roomId == null || roomId.isBlank()) {
            throw new IllegalArgumentException("Room ID is required");
        }

        Session session = sessionRepository.findByRoomId(roomId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Meeting not found"));

        boolean isMentor = email.equalsIgnoreCase(session.getMentorEmail());
        boolean isStudent = email.equalsIgnoreCase(session.getStudentEmail());

        if (!isMentor && !isStudent) {
            throw new AccessDeniedException(
                    "You are not a participant in this meeting");
        }

        Object typeObject = message.get("type");

        if (!(typeObject instanceof String)) {
            throw new IllegalArgumentException("Signal type is required");
        }

        String type = (String) typeObject;

        if ("end-meeting".equals(type) && !isMentor) {
            throw new AccessDeniedException(
                "Only the assigned mentor can end the meeting");
        }

        if (!type.equals("ready")
                && !type.equals("offer")
                && !type.equals("answer")
                && !type.equals("candidate")
                && !type.equals("leave")
                && !type.equals("end-meeting")) {

            throw new IllegalArgumentException("Invalid call signal");
        }

        messagingTemplate.convertAndSend(
                "/topic/call/" + roomId,
               (Object) message);
    }
}