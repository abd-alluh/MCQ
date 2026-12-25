import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DoctorService } from '../../../doctor/services/doctor.service';
import { AuthService, CurrentUser } from '../../../auth/services/auth.service';
import { NotificationService } from '../../../shared/notification.service';
import { MatRadioButton, MatRadioChange } from '@angular/material/radio';
import { MatButton } from '@angular/material/button';
import { AnswerKey, ExamQuestionResponse, ExamResponse } from '../../../doctor/models/exam.model';

interface ExamQuestionView extends ExamQuestionResponse {
  chosenAnswer?: AnswerKey;
}

interface StudentExamView extends Omit<ExamResponse, 'questions'> {
  questions: ExamQuestionView[];
}

@Component({
  selector: 'app-exam',
  templateUrl: './exam.component.html',
  styleUrls: ['./exam.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [MatRadioButton, MatButton],
})
export class ExamComponent implements OnInit {
  id: string | null;
  score = -1;
  total = 0;
  user: CurrentUser | null = null;
  subject: StudentExamView = { id: 0, name: '', questions: [] };
  showScore: boolean = false;
  validExam: boolean = true;
  constructor(
    private route: ActivatedRoute,
    private serv: DoctorService,
    private notifications: NotificationService,
    private authServ: AuthService,
  ) {
    this.id = this.route.snapshot.paramMap.get('id');
  }

  ngOnInit(): void {
    this.showSubject();
    this.getRole();
  }
  showSubject() {
    if (this.id === null) return;
    this.serv.showSubject(this.id).subscribe((subject) => {
      this.subject = { ...subject, questions: subject.questions.map((question) => ({ ...question })) };
      this.total = subject.questions.length;
    });
  }
  delete(index: number) {
    if (this.id === null) return;
    const questionId = this.subject.questions[index]?.id;
    if (!questionId) return;
    this.serv.deleteQuestion(this.id, questionId).subscribe({
      next: () => {
        this.subject.questions.splice(index, 1);
        this.total = this.subject.questions.length;
        this.notifications.success('تم حذف السؤال بنجاح');
      },
      error: () => this.notifications.error('تعذر حذف السؤال'),
    });
  }
  getRole() {
    this.authServ.getRole().subscribe((user) => {
      this.user = user;
      if (this.user?.role === 'students') {
        this.authServ.getMyAttempts().subscribe((attempts) => {
          const attempt = attempts.find((item) => item.examId === Number(this.id));
          if (attempt) {
            this.validExam = false;
            this.score = attempt.score;
            this.total = attempt.total;
            this.showScore = true;
          }
        });
      }
    });
  }
  checkAnswer(event: MatRadioChange) {
    const questionIndex = Number(event.source.name);
    if (!Number.isInteger(questionIndex) || !this.subject.questions[questionIndex]) return;
    this.subject.questions[questionIndex].chosenAnswer = event.value as AnswerKey;
  }
  getResults() {
    if (this.id === null) return;
    const answers = this.subject.questions.map((question) => ({
      questionId: question.id,
      answer: question.chosenAnswer ?? '',
    }));
    if (answers.some((answer) => !answer.answer)) {
      this.notifications.error('يرجى الإجابة عن جميع الأسئلة');
      return;
    }
    this.authServ.submitAttempt(this.id, answers).subscribe({
      next: (result) => {
        this.score = result.score;
        this.total = result.total;
        this.showScore = true;
        this.validExam = false;
        this.notifications.success('تم تسجيل الدرجة بنجاح');
      },
      error: (error) => {
        this.notifications.error(error.status === 409 ? 'لقد اجتزت هذا الامتحان مسبقا' : 'تعذر تسجيل النتيجة');
      },
    });
  }
}
