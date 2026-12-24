package com.mentorship.backend.service;

import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import com.mentorship.backend.dto.CodeExecutionRequest;
import com.mentorship.backend.dto.CodeExecutionResponse;

@Service
public class CodeExecutionService {

    private final RestClient restClient;
    private final String apiKey;

    public CodeExecutionService(
            RestClient.Builder builder,
            @Value("${judge0.api.url}") String judge0Url,
            @Value("${onlinecompiler.api.key}") String apiKey) {

        this.apiKey = apiKey;

        this.restClient = builder
                .baseUrl(judge0Url)
                .build();
    }

    public CodeExecutionResponse executeCode(
            CodeExecutionRequest request) {

        if (request == null ||
                request.getSourceCode() == null ||
                request.getSourceCode().isBlank()) {

            throw new IllegalArgumentException(
                    "Java source code is required.");
        }

        try {
            Map<String, Object> submission = new HashMap<>();

            submission.put(
                    "source_code",
                    request.getSourceCode());

            submission.put("language_id", 62);
            submission.put("stdin", "");

            // Submit Java code to OnlineCompiler
            Map<?, ?> result = restClient.post()
                    .uri("/submissions?base64_encoded=false&wait=false")
                    .header("X-Auth-Token", apiKey)
                    .body(submission)
                    .retrieve()
                    .body(Map.class);

            if (result == null || result.get("token") == null) {
                throw new RuntimeException(
                        "OnlineCompiler did not return an execution token.");
            }

            String token = result.get("token").toString();

            // Poll for execution result
            for (int attempt = 0; attempt < 20; attempt++) {

                Thread.sleep(1000);

                Map<?, ?> response = restClient.get()
                        .uri(
                                "/submissions/{token}?base64_encoded=false",
                                token)
                        .header("X-Auth-Token", apiKey)
                        .retrieve()
                        .body(Map.class);

                if (response == null) {
                    continue;
                }

                Map<?, ?> status =
                        (Map<?, ?>) response.get("status");

                String description = status == null
                        ? "Unknown"
                        : String.valueOf(status.get("description"));

                if ("Accepted".equals(description) ||
                        "Compilation Error".equals(description) ||
                        description.startsWith("Runtime Error") ||
                        "Wrong Answer".equals(description) ||
                        "Time Limit Exceeded".equals(description) ||
                        "Memory Limit Exceeded".equals(description) ||
                        "Internal Error".equals(description)) {

                    return createResponse(response, description);
                }

                if ("In Queue".equals(description) ||
                        "Processing".equals(description)) {
                    continue;
                }

                return createResponse(response, description);
            }

            return new CodeExecutionResponse(
                    "",
                    "Execution is taking too long. Please try again.",
                    "TIMEOUT");

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

            return new CodeExecutionResponse(
                    "",
                    "Code execution was interrupted.",
                    "ERROR");

        } catch (Exception exception) {

            return new CodeExecutionResponse(
                    "",
                    exception.getMessage(),
                    "ERROR");
        }
    }

    private CodeExecutionResponse createResponse(
            Map<?, ?> response,
            String status) {

        String output = value(response.get("stdout"));
        String compileOutput = value(response.get("compile_output"));
        String error = value(response.get("stderr"));

        if (error.isBlank()) {
            error = compileOutput;
        }

        if (error.isBlank()) {
            error = value(response.get("message"));
        }

        return new CodeExecutionResponse(
                output,
                error,
                status);
    }

    private String value(Object object) {
        return object == null ? "" : object.toString();
    }
}