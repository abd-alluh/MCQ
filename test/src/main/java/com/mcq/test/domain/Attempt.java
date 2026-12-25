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
import java.time.Instant;

@Entity
@Table(name = "attempts", uniqueConstraints = @UniqueConstraint(name = "uk_attempts_exam_student", columnNames = {"exam_id", "student_id"}))
public class Attempt {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "exam_id", nullable = false)
    private Exam exam;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private AppUser student;

    @Column(nullable = false)
    private int score;

    @Column(nullable = false)
    private int total;

    @Column(name = "submitted_at", nullable = false)
    private Instant submittedAt;

    protected Attempt() {}

    public Attempt(Exam exam, AppUser student, int score, int total) {
        this.exam = exam;
        this.student = student;
        this.score = score;
        this.total = total;
        this.submittedAt = Instant.now();
    }

    public Long getId() { return id; }
    public Exam getExam() { return exam; }
    public AppUser getStudent() { return student; }
    public int getScore() { return score; }
    public int getTotal() { return total; }
    public Instant getSubmittedAt() { return submittedAt; }
}