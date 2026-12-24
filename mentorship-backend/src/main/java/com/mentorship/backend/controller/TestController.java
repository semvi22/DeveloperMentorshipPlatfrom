package com.mentorship.backend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class TestController {

    @GetMapping("/api/public/hello")
    public String publicApi() {
        return "Hello! DevMentor Backend is working!";
    }
}