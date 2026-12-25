package com.mcq.test.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(name = "attempt_answers", uniqueConstraints = @UniqueConstraint(name = "uk_attempt_answers_attempt_question", columnNames = {"attempt_id", "question_id"}))
public class AttemptAnswer {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "attempt_id", nullable = false)
    private Attempt attempt;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "question_id", nullable = false)
    private Question question;

    @Column(name = "selected_answer_key", nullable = false, length = 20)
    private String selectedAnswerKey;

    @Column(nullable = false)
    private boolean correct;

    protected AttemptAnswer() {}

    public AttemptAnswer(Attempt attempt, Question question, String selectedAnswerKey, boolean correct) {
        this.attempt = attempt;
        this.question = question;
        this.selectedAnswerKey = selectedAnswerKey;
        this.correct = correct;
    }
}