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

@Entity
@Table(name = "questions")
public class Question {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "exam_id", nullable = false)
    private Exam exam;

    @Column(name = "question_text", nullable = false, length = 2000)
    private String question;

    @Column(nullable = false, length = 1000)
    private String answer1;

    @Column(nullable = false, length = 1000)
    private String answer2;

    @Column(nullable = false, length = 1000)
    private String answer3;

    @Column(nullable = false, length = 1000)
    private String answer4;

    @Column(name = "correct_answer_key", nullable = false, length = 20)
    private String correctAnswerKey;

    protected Question() {}

    public Question(String question, String answer1, String answer2, String answer3, String answer4, String correctAnswerKey) {
        this.question = question;
        this.answer1 = answer1;
        this.answer2 = answer2;
        this.answer3 = answer3;
        this.answer4 = answer4;
        this.correctAnswerKey = correctAnswerKey;
    }

    public void setExam(Exam exam) { this.exam = exam; }
    public Long getId() { return id; }
    public String getQuestion() { return question; }
    public String getAnswer1() { return answer1; }
    public String getAnswer2() { return answer2; }
    public String getAnswer3() { return answer3; }
    public String getAnswer4() { return answer4; }
    public String getCorrectAnswerKey() { return correctAnswerKey; }
}