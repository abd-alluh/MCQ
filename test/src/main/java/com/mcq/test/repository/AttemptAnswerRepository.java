package com.mcq.test.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.mcq.test.domain.AttemptAnswer;

public interface AttemptAnswerRepository extends JpaRepository<AttemptAnswer, Long> {}