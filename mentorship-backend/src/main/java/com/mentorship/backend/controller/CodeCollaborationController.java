package com.mentorship.backend.controller;

import java.util.Map;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

@Controller
public class CodeCollaborationController {

    private final SimpMessagingTemplate messagingTemplate;

    public CodeCollaborationController(
            SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    @MessageMapping("/meeting/{roomId}/code")
    public void handleCodeUpdate(
            @Payload Map<String, Object> message) {

        String roomId = (String) message.get("roomId");
        Object code = message.get("code");

        if (roomId == null || roomId.isBlank() || code == null) {
            return;
        }

        messagingTemplate.convertAndSend(
                "/topic/meeting/" + roomId + "/code",
                (Object)message
        );
    }
}