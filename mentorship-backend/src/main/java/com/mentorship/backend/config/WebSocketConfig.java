package com.mentorship.backend.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

import org.springframework.messaging.simp.config.ChannelRegistration;

import com.mentorship.backend.security.JwtChannelInterceptor;


@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {

        config.enableSimpleBroker("/topic");

        config.setApplicationDestinationPrefixes("/app");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {

        registry.addEndpoint("/ws")
        .setAllowedOriginPatterns(
                "http://localhost:3000",
                "http://192.168..:3000",
                "https://curriculum-father-holder-barry.trycloudflare.com")
        .withSockJS();
        
    }
    private final JwtChannelInterceptor jwtChannelInterceptor;

    public WebSocketConfig(
            JwtChannelInterceptor jwtChannelInterceptor) {
        this.jwtChannelInterceptor = jwtChannelInterceptor;
    }
    @Override
    public void configureClientInboundChannel(
            ChannelRegistration registration) {

        registration.interceptors(jwtChannelInterceptor);
    }
}