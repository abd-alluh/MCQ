package com.mcq.test.web;

import com.mcq.test.security.UserPrincipal;
import com.mcq.test.service.ExamService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/exams")
public class ExamController {
    private final ExamService exams;

    public ExamController(ExamService exams) { this.exams = exams; }

    @GetMapping
    public List<ApiDtos.ExamResponse> list(@AuthenticationPrincipal UserPrincipal principal) {
        return exams.list(principal);
    }

    @GetMapping("/{id}")
    public ApiDtos.ExamResponse get(@PathVariable Long id, @AuthenticationPrincipal UserPrincipal principal) {
        return exams.get(id, principal);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('DOCTOR')")
    public ApiDtos.ExamResponse create(@Valid @RequestBody ApiDtos.ExamRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return exams.create(request, principal);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('DOCTOR')")
    public ApiDtos.ExamResponse update(@PathVariable Long id, @Valid @RequestBody ApiDtos.ExamRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return exams.update(id, request, principal);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('DOCTOR')")
    public void delete(@PathVariable Long id, @AuthenticationPrincipal UserPrincipal principal) {
        exams.delete(id, principal);
    }

    @DeleteMapping("/{examId}/questions/{questionId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('DOCTOR')")
    public void deleteQuestion(@PathVariable Long examId, @PathVariable Long questionId,
            @AuthenticationPrincipal UserPrincipal principal) {
        exams.deleteQuestion(examId, questionId, principal);
    }
}