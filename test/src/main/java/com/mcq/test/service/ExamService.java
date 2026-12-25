package com.mcq.test.service;

import com.mcq.test.domain.AppUser;
import com.mcq.test.domain.Exam;
import com.mcq.test.domain.Question;
import com.mcq.test.domain.Role;
import com.mcq.test.repository.AttemptRepository;
import com.mcq.test.repository.ExamRepository;
import com.mcq.test.repository.UserRepository;
import com.mcq.test.security.UserPrincipal;
import com.mcq.test.web.ApiDtos;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ExamService {
    private final ExamRepository exams;
    private final UserRepository users;
    private final AttemptRepository attempts;

    public ExamService(ExamRepository exams, UserRepository users, AttemptRepository attempts) {
        this.exams = exams;
        this.users = users;
        this.attempts = attempts;
    }

    @Transactional(readOnly = true)
    public List<ApiDtos.ExamResponse> list(UserPrincipal principal) {
        List<Exam> found = principal.role().equals(Role.DOCTOR.name())
                ? exams.findAllByOwnerIdOrderByCreatedAtDesc(principal.id())
                : exams.findAllByOrderByCreatedAtDesc();
        return found.stream().map(ExamService::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public ApiDtos.ExamResponse get(Long id, UserPrincipal principal) {
        Exam exam = findExam(id);
        if (principal.role().equals(Role.DOCTOR.name()) && !exam.getOwner().getId().equals(principal.id())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You do not own this exam");
        }
        return toResponse(exam);
    }

    @Transactional
    public ApiDtos.ExamResponse create(ApiDtos.ExamRequest request, UserPrincipal principal) {
        AppUser owner = users.findById(principal.id())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User was not found"));
        Exam exam = new Exam(request.name().trim(), owner);
        exam.replaceQuestions(toQuestions(request));
        return toResponse(exams.save(exam));
    }

    @Transactional
    public ApiDtos.ExamResponse update(Long id, ApiDtos.ExamRequest request, UserPrincipal principal) {
        Exam exam = findExam(id);
        requireOwner(exam, principal);
        if (attempts.countByExamId(id) > 0) {
            throw new ApiException(HttpStatus.CONFLICT, "Exam cannot be changed after an attempt");
        }
        exam.setName(request.name().trim());
        exam.replaceQuestions(toQuestions(request));
        return toResponse(exam);
    }

    @Transactional
    public void delete(Long id, UserPrincipal principal) {
        Exam exam = findExam(id);
        requireOwner(exam, principal);
        if (attempts.countByExamId(id) > 0) {
            throw new ApiException(HttpStatus.CONFLICT, "Exam with submitted attempts cannot be deleted");
        }
        exams.delete(exam);
    }

    @Transactional
    public void deleteQuestion(Long examId, Long questionId, UserPrincipal principal) {
        Exam exam = findExam(examId);
        requireOwner(exam, principal);
        if (attempts.countByExamId(examId) > 0) {
            throw new ApiException(HttpStatus.CONFLICT, "Exam with submitted attempts cannot be changed");
        }
        if (!exam.removeQuestion(questionId)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Question was not found");
        }
    }

    @Transactional(readOnly = true)
    public Exam findExam(Long id) {
        return exams.findWithQuestionsById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Exam was not found"));
    }

    private static void requireOwner(Exam exam, UserPrincipal principal) {
        if (!exam.getOwner().getId().equals(principal.id())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You do not own this exam");
        }
    }

    private static List<Question> toQuestions(ApiDtos.ExamRequest request) {
        return request.questions().stream().map(question -> new Question(
                question.question().trim(), question.answer1().trim(), question.answer2().trim(),
                question.answer3().trim(), question.answer4().trim(), question.correctAnswer())).toList();
    }

    public static ApiDtos.ExamResponse toResponse(Exam exam) {
        List<ApiDtos.QuestionResponse> questions = exam.getQuestions().stream()
                .map(question -> new ApiDtos.QuestionResponse(question.getId(), question.getQuestion(),
                        question.getAnswer1(), question.getAnswer2(), question.getAnswer3(), question.getAnswer4()))
                .toList();
        return new ApiDtos.ExamResponse(exam.getId(), exam.getName(), questions);
    }
}