package com.mentorship.backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.mentorship.backend.dto.CodeExecutionRequest;
import com.mentorship.backend.dto.CodeExecutionResponse;
import com.mentorship.backend.service.CodeExecutionService;

@RestController
@RequestMapping("/api/code")
public class CodeExecutionController {

    private final CodeExecutionService codeExecutionService;

    public CodeExecutionController(
            CodeExecutionService codeExecutionService) {
        this.codeExecutionService = codeExecutionService;
    }

    @PostMapping("/execute")
    public ResponseEntity<CodeExecutionResponse> executeCode(
            @RequestBody CodeExecutionRequest request) {

        CodeExecutionResponse response =
                codeExecutionService.executeCode(request);

        return ResponseEntity.ok(response);
    }
}