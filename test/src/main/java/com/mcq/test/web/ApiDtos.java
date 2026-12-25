package com.mcq.test.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;

public final class ApiDtos {
    private ApiDtos() {}

    public record RegisterRequest(
            @NotBlank @Size(max = 120) String userName,
            @NotBlank @Email @Size(max = 320) String email,
            @NotBlank @Size(min = 8, max = 72) String password) {}

    public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) {}

    public record UserResponse(Long id, String userName, String email, String role) {}

    public record QuestionRequest(
            @NotBlank @Size(max = 2000) String question,
            @NotBlank @Size(max = 1000) String answer1,
            @NotBlank @Size(max = 1000) String answer2,
            @NotBlank @Size(max = 1000) String answer3,
            @NotBlank @Size(max = 1000) String answer4,
            @NotBlank @Pattern(regexp = "answer[1-4]") String correctAnswer) {}

    public record ExamRequest(@NotBlank @Size(max = 200) String name, @NotEmpty List<@Valid QuestionRequest> questions) {}

    public record QuestionResponse(Long id, String question, String answer1, String answer2, String answer3, String answer4) {}

    public record ExamResponse(Long id, String name, List<QuestionResponse> questions) {}

    public record AnswerRequest(@NotNull Long questionId, @NotBlank String answer) {}

    public record AttemptRequest(@NotEmpty List<@Valid AnswerRequest> answers) {}

    public record AttemptResponse(Long id, Long examId, String examName, int score, int total, Instant submittedAt) {}

    public record StudentResult(Long studentId, String userName, String email, Long examId, String examName,
            int score, int total, Instant submittedAt) {}
}