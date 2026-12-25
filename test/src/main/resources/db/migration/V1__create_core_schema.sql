CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    user_name VARCHAR(120) NOT NULL,
    email VARCHAR(320) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_users_email UNIQUE (email),
    CONSTRAINT ck_users_role CHECK (role IN ('STUDENT', 'DOCTOR'))
);

CREATE TABLE exams (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    owner_id BIGINT NOT NULL REFERENCES users (id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE questions (
    id BIGSERIAL PRIMARY KEY,
    exam_id BIGINT NOT NULL REFERENCES exams (id) ON DELETE CASCADE,
    question_text VARCHAR(2000) NOT NULL,
    answer1 VARCHAR(1000) NOT NULL,
    answer2 VARCHAR(1000) NOT NULL,
    answer3 VARCHAR(1000) NOT NULL,
    answer4 VARCHAR(1000) NOT NULL,
    correct_answer_key VARCHAR(20) NOT NULL,
    CONSTRAINT ck_questions_correct_key CHECK (correct_answer_key IN ('answer1', 'answer2', 'answer3', 'answer4'))
);

CREATE TABLE attempts (
    id BIGSERIAL PRIMARY KEY,
    exam_id BIGINT NOT NULL REFERENCES exams (id),
    student_id BIGINT NOT NULL REFERENCES users (id),
    score INTEGER NOT NULL,
    total INTEGER NOT NULL,
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_attempts_exam_student UNIQUE (exam_id, student_id),
    CONSTRAINT ck_attempts_score CHECK (score >= 0 AND score <= total),
    CONSTRAINT ck_attempts_total CHECK (total > 0)
);

CREATE TABLE attempt_answers (
    id BIGSERIAL PRIMARY KEY,
    attempt_id BIGINT NOT NULL REFERENCES attempts (id) ON DELETE CASCADE,
    question_id BIGINT NOT NULL REFERENCES questions (id),
    selected_answer_key VARCHAR(20) NOT NULL,
    correct BOOLEAN NOT NULL,
    CONSTRAINT ck_attempt_answers_key CHECK (selected_answer_key IN ('answer1', 'answer2', 'answer3', 'answer4')),
    CONSTRAINT uk_attempt_answers_attempt_question UNIQUE (attempt_id, question_id)
);

CREATE INDEX idx_exams_owner_id ON exams (owner_id);
CREATE INDEX idx_questions_exam_id ON questions (exam_id);
CREATE INDEX idx_attempts_student_id ON attempts (student_id);
CREATE INDEX idx_attempts_exam_id ON attempts (exam_id);