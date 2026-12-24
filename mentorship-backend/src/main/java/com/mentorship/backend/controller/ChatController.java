package com.mentorship.backend.controller;

import java.util.Map;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

@Controller
public class ChatController {

    private final SimpMessagingTemplate messagingTemplate;

    public ChatController(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    @MessageMapping("/chat/{roomId}")
    public void handleChatMessage(
            @Payload Map<String, Object> message) {

        String roomId = (String) message.get("roomId");

        if (roomId == null || roomId.isBlank()) {
            return;
        }

        messagingTemplate.convertAndSend(
                "/topic/chat/" + roomId,
                (Object)message
        );
    }
}