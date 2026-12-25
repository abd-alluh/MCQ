package com.mcq.test.repository;

import com.mcq.test.domain.Attempt;
import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AttemptRepository extends JpaRepository<Attempt, Long> {
    boolean existsByExamIdAndStudentId(Long examId, Long studentId);
    long countByExamId(Long examId);

    @EntityGraph(attributePaths = {"exam", "student"})
    List<Attempt> findAllByStudentIdOrderBySubmittedAtDesc(Long studentId);

    @EntityGraph(attributePaths = {"exam", "student"})
    List<Attempt> findAllByExamOwnerIdOrderBySubmittedAtDesc(Long ownerId);
}