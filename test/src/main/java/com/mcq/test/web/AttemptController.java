package com.mcq.test.web;

import com.mcq.test.security.UserPrincipal;
import com.mcq.test.service.AttemptService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class AttemptController {
    private final AttemptService attempts;

    public AttemptController(AttemptService attempts) { this.attempts = attempts; }

    @PostMapping("/exams/{id}/attempts")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('STUDENT')")
    public ApiDtos.AttemptResponse submit(@PathVariable Long id, @Valid @RequestBody ApiDtos.AttemptRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return attempts.submit(id, request, principal);
    }

    @GetMapping("/attempts/me")
    @PreAuthorize("hasRole('STUDENT')")
    public List<ApiDtos.AttemptResponse> myAttempts(@AuthenticationPrincipal UserPrincipal principal) {
        return attempts.myAttempts(principal);
    }

    @GetMapping("/results")
    @PreAuthorize("hasRole('DOCTOR')")
    public List<ApiDtos.StudentResult> results(@AuthenticationPrincipal UserPrincipal principal) {
        return attempts.doctorResults(principal);
    }
}