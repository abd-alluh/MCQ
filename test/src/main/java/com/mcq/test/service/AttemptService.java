package com.mcq.test.service;

import com.mcq.test.domain.AppUser;
import com.mcq.test.domain.Attempt;
import com.mcq.test.domain.AttemptAnswer;
import com.mcq.test.domain.Exam;
import com.mcq.test.domain.Question;
import com.mcq.test.domain.Role;
import com.mcq.test.repository.AttemptAnswerRepository;
import com.mcq.test.repository.AttemptRepository;
import com.mcq.test.repository.UserRepository;
import com.mcq.test.security.UserPrincipal;
import com.mcq.test.web.ApiDtos;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AttemptService {
    private final ExamService exams;
    private final UserRepository users;
    private final AttemptRepository attempts;
    private final AttemptAnswerRepository answers;

    public AttemptService(ExamService exams, UserRepository users, AttemptRepository attempts, AttemptAnswerRepository answers) {
        this.exams = exams;
        this.users = users;
        this.attempts = attempts;
        this.answers = answers;
    }

    @Transactional
    public ApiDtos.AttemptResponse submit(Long examId, ApiDtos.AttemptRequest request, UserPrincipal principal) {
        if (!principal.role().equals(Role.STUDENT.name())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only students can submit exams");
        }
        Exam exam = exams.findExam(examId);
        if (exam.getQuestions().isEmpty()) {
            throw new ApiException(HttpStatus.CONFLICT, "Exam has no questions");
        }
        if (attempts.existsByExamIdAndStudentId(examId, principal.id())) {
            throw new ApiException(HttpStatus.CONFLICT, "Exam was already submitted");
        }

        Map<Long, String> selected = new HashMap<>();
        for (ApiDtos.AnswerRequest answer : request.answers()) {
            if (selected.put(answer.questionId(), answer.answer()) != null) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Duplicate question answer");
            }
        }
        if (selected.size() != exam.getQuestions().size()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Answer every question exactly once");
        }

        Map<Long, Question> examQuestions = new HashMap<>();
        exam.getQuestions().forEach(question -> examQuestions.put(question.getId(), question));
        if (!examQuestions.keySet().equals(selected.keySet())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Answers do not match this exam");
        }

        int score = 0;
        for (Question question : exam.getQuestions()) {
            String answer = selected.get(question.getId());
            if (!Set.of("answer1", "answer2", "answer3", "answer4").contains(answer)) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid answer choice");
            }
            if (question.getCorrectAnswerKey().equals(answer)) score++;
        }

        AppUser student = users.findById(principal.id())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User was not found"));
        Attempt attempt;
        try {
            attempt = attempts.saveAndFlush(new Attempt(exam, student, score, exam.getQuestions().size()));
        } catch (DataIntegrityViolationException exception) {
            throw new ApiException(HttpStatus.CONFLICT, "Exam was already submitted");
        }
        List<AttemptAnswer> savedAnswers = exam.getQuestions().stream()
                .map(question -> new AttemptAnswer(attempt, question, selected.get(question.getId()),
                        question.getCorrectAnswerKey().equals(selected.get(question.getId()))))
                .toList();
        try {
            answers.saveAll(savedAnswers);
        } catch (DataIntegrityViolationException exception) {
            throw new ApiException(HttpStatus.CONFLICT, "Exam was already submitted");
        }
        return toResponse(attempt);
    }

    @Transactional(readOnly = true)
    public List<ApiDtos.AttemptResponse> myAttempts(UserPrincipal principal) {
        return attempts.findAllByStudentIdOrderBySubmittedAtDesc(principal.id()).stream()
                .map(AttemptService::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<ApiDtos.StudentResult> doctorResults(UserPrincipal principal) {
        if (!principal.role().equals(Role.DOCTOR.name())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only doctors can view all student results");
        }
        return attempts.findAllByExamOwnerIdOrderBySubmittedAtDesc(principal.id()).stream()
                .map(attempt -> new ApiDtos.StudentResult(attempt.getStudent().getId(),
                        attempt.getStudent().getUserName(), attempt.getStudent().getEmail(), attempt.getExam().getId(),
                        attempt.getExam().getName(), attempt.getScore(), attempt.getTotal(), attempt.getSubmittedAt()))
                .toList();
    }

    private static ApiDtos.AttemptResponse toResponse(Attempt attempt) {
        return new ApiDtos.AttemptResponse(attempt.getId(), attempt.getExam().getId(), attempt.getExam().getName(),
                attempt.getScore(), attempt.getTotal(), attempt.getSubmittedAt());
    }
}