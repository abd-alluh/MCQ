package com.mcq.test;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.mcq.test.domain.AppUser;
import com.mcq.test.domain.Role;
import com.mcq.test.repository.AttemptAnswerRepository;
import com.mcq.test.repository.AttemptRepository;
import com.mcq.test.repository.ExamRepository;
import com.mcq.test.repository.UserRepository;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpSession;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ApiIntegrationTests {
    @Autowired MockMvc mvc;
    @Autowired UserRepository users;
    @Autowired ExamRepository exams;
    @Autowired AttemptRepository attempts;
    @Autowired AttemptAnswerRepository answers;
    @Autowired PasswordEncoder passwords;
    @Autowired ObjectMapper objectMapper;

    @BeforeEach
    void clearDatabase() {
        answers.deleteAll();
        attempts.deleteAll();
        exams.deleteAll();
        users.deleteAll();
    }

    @Test
    void csrfCookieProtectsStateChangingRequests() throws Exception {
        CsrfSession csrf = csrfSession();
        String registration = registration("csrf@example.com");
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(registration))
                .andExpect(status().isForbidden());
        mvc.perform(withCsrf(post("/api/auth/register"), csrf).contentType(MediaType.APPLICATION_JSON).content(registration))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("STUDENT"));
        mvc.perform(withCsrf(post("/api/auth/register"), csrf).contentType(MediaType.APPLICATION_JSON).content(registration))
                .andExpect(status().isConflict());
    }

    @Test
    void authenticatesCreatesSafeExamAndPersistsServerScoredAttempt() throws Exception {
        users.save(new AppUser("Doctor", "doctor@example.com", passwords.encode("doctor-password"), Role.DOCTOR));
        AuthenticatedSession doctor = login("doctor@example.com", "doctor-password");
        String examJson = """
                {"name":"Math","questions":[{"question":"2+2?","answer1":"4","answer2":"5","answer3":"6","answer4":"7","correctAnswer":"answer1"}]}
                """;
        MvcResult createExam = mvc.perform(withCsrf(post("/api/exams"), doctor)
                        .contentType(MediaType.APPLICATION_JSON).content(examJson))
                .andExpect(status().isCreated())
                .andReturn();
        JsonNode exam = objectMapper.readTree(createExam.getResponse().getContentAsString());
        long examId = exam.get("id").asLong();
        long questionId = exam.get("questions").get(0).get("id").asLong();
        org.junit.jupiter.api.Assertions.assertFalse(createExam.getResponse().getContentAsString().contains("correctAnswer"));

        mvc.perform(withCsrf(post("/api/auth/register"), csrfSession())
                        .contentType(MediaType.APPLICATION_JSON).content(registration("student@example.com")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("STUDENT"))
                .andExpect(jsonPath("$.password").doesNotExist());
        AuthenticatedSession student = login("student@example.com", "student-password");

        mvc.perform(withCsrf(post("/api/exams"), student)
                        .contentType(MediaType.APPLICATION_JSON).content(examJson))
                .andExpect(status().isForbidden());

        mvc.perform(get("/api/exams/" + examId).session(student.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.questions[0].correctAnswer").doesNotExist());
        String submission = "{\"answers\":[{\"questionId\":" + questionId + ",\"answer\":\"answer1\"}]}";
        mvc.perform(withCsrf(post("/api/exams/" + examId + "/attempts"), student)
                        .contentType(MediaType.APPLICATION_JSON).content(submission))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.score").value(1))
                .andExpect(jsonPath("$.total").value(1));
        mvc.perform(withCsrf(post("/api/exams/" + examId + "/attempts"), student)
                        .contentType(MediaType.APPLICATION_JSON).content(submission))
                .andExpect(status().isConflict());
        mvc.perform(get("/api/results").session(doctor.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].score").value(1))
                .andExpect(jsonPath("$[0].userName").value("Student"));
    }

    private AuthenticatedSession login(String email, String password) throws Exception {
        CsrfSession csrf = csrfSession();
        MvcResult result = mvc.perform(withCsrf(post("/api/auth/login"), csrf).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isOk())
                .andReturn();
        HttpSession session = result.getRequest().getSession(false);
        org.junit.jupiter.api.Assertions.assertNotNull(session);
        return new AuthenticatedSession((MockHttpSession) session, csrf.cookie());
    }

    private CsrfSession csrfSession() throws Exception {
        MvcResult result = mvc.perform(get("/api/auth/csrf")).andExpect(status().isOk()).andReturn();
        Cookie cookie = result.getResponse().getCookie("XSRF-TOKEN");
        MockHttpSession session = (MockHttpSession) result.getRequest().getSession(false);
        org.junit.jupiter.api.Assertions.assertNotNull(cookie);
        org.junit.jupiter.api.Assertions.assertNotNull(session);
        return new CsrfSession(session, cookie);
    }

    private static MockHttpServletRequestBuilder withCsrf(MockHttpServletRequestBuilder request, CsrfSession session) {
        return request.session(session.session()).cookie(session.cookie())
                .header("X-XSRF-TOKEN", session.cookie().getValue());
    }

    private static MockHttpServletRequestBuilder withCsrf(MockHttpServletRequestBuilder request, AuthenticatedSession session) {
        return request.session(session.session()).cookie(session.cookie())
                .header("X-XSRF-TOKEN", session.cookie().getValue());
    }

    private static String registration(String email) {
        return "{\"userName\":\"Student\",\"email\":\"" + email + "\",\"password\":\"student-password\"}";
    }

    private record CsrfSession(MockHttpSession session, Cookie cookie) {}
    private record AuthenticatedSession(MockHttpSession session, Cookie cookie) {}
}
