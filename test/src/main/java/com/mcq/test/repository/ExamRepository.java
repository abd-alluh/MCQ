package com.mcq.test.repository;

import com.mcq.test.domain.Exam;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ExamRepository extends JpaRepository<Exam, Long> {
    @EntityGraph(attributePaths = "questions")
    List<Exam> findAllByOrderByCreatedAtDesc();

    @EntityGraph(attributePaths = "questions")
    Optional<Exam> findWithQuestionsById(Long id);

    @EntityGraph(attributePaths = "questions")
    List<Exam> findAllByOwnerIdOrderByCreatedAtDesc(Long ownerId);
}