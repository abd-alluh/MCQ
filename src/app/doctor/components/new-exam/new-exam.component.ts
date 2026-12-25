import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { MatRadioButton, MatRadioChange, MatRadioGroup } from '@angular/material/radio';
import { DoctorService } from '../../services/doctor.service';
import { NotificationService } from '../../../shared/notification.service';
import { AnswerKey, ExamQuestion, ExamRequest, ExamResponse } from '../../models/exam.model';
import {
  MatStepper,
  MatStep,
  MatStepperPrevious,
} from '@angular/material/stepper';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { Dir } from '@angular/cdk/bidi';

@Component({
  selector: 'app-new-exam',
  templateUrl: './new-exam.component.html',
  styleUrls: ['./new-exam.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    MatStepper,
    MatStep,
    MatFormField,
    MatLabel,
    MatInput,
    ReactiveFormsModule,
    MatButton,
    MatRadioGroup,
    MatRadioButton,
    MatStepperPrevious,
    Dir,
  ],
})
export class NewExamComponent implements OnInit {
  name = new FormControl('', { nonNullable: true });
  questionForm!: FormGroup<{
    question: FormControl<string>;
    answer1: FormControl<string>;
    answer2: FormControl<string>;
    answer3: FormControl<string>;
    answer4: FormControl<string>;
    correctAnswer: FormControl<AnswerKey | ''>;
  }>;
  questions: ExamQuestion[] = [];
  correctAns: AnswerKey | null = null;
  id: number | null = null;
  stepIndex: number = 0;
  startQuiz: boolean = false;
  preview: boolean = false;
  saving = false;
  subjectName: string = '';
  editingIndex: number | undefined;
  private savedQuestions: ExamQuestion[] = [];

  constructor(
    private formBuild: FormBuilder,
    private notifications: NotificationService,
    private docsev: DoctorService,
  ) {}

  ngOnInit(): void {
    this.createForm();
  }
  createForm() {
    this.questionForm = this.formBuild.nonNullable.group({
      question: ['', [Validators.required]],
      answer1: ['', [Validators.required]],
      answer2: ['', [Validators.required]],
      answer3: ['', [Validators.required]],
      answer4: ['', [Validators.required]],
      correctAnswer: this.formBuild.nonNullable.control<AnswerKey | ''>(''),
    });
  }
  addQuestion() {
    if (!this.correctAns) {
      this.notifications.error('يرجي اختيار الاجابة الصحيحة');
      return;
    }

    if (this.questionForm.invalid) {
      this.notifications.error('يرجي ملء جميع الحقول المطلوبة');
      return;
    }

    const formValue = this.questionForm.getRawValue();
    const model: ExamQuestion = {
      question: formValue.question,
      answer1: formValue.answer1,
      answer2: formValue.answer2,
      answer3: formValue.answer3,
      answer4: formValue.answer4,
      correctAnswer: this.correctAns,
    };

    if (this.editingIndex !== undefined) {
      const id = this.questions[this.editingIndex]?.id;
      if (id !== undefined) model.id = id;
      this.questions[this.editingIndex] = model;
      this.editingIndex = undefined;
      this.notifications.success('تم تعديل السؤال بنجاح');
    } else {
      this.questions.push(model);
      this.notifications.success('تمت اضافة السؤال بنجاح');
    }

    this.clear();
  }
  getCorrect(event: MatRadioChange) {
    this.correctAns = event.value as AnswerKey;
  }
  start() {
    const subjectName = this.name.value.trim();
    if (!subjectName) {
      this.notifications.error('يرجي كتابة اسم المادة');
      return;
    } else {
      this.subjectName = subjectName;
      this.stepIndex = 1;
      this.startQuiz = true;
    }
  }
  clear() {
    this.questionForm.reset({
      question: '',
      answer1: '',
      answer2: '',
      answer3: '',
      answer4: '',
      correctAnswer: '',
    });
    this.correctAns = null;
    this.editingIndex = undefined;
  }
  back() {
    if (this.preview) {
      this.questions = this.savedQuestions.map((question) => ({ ...question }));
      this.name.setValue(this.subjectName);
      this.clear();
      this.stepIndex = 2;
      return;
    }

    this.questionForm.reset();
    this.questions = [];
    this.subjectName = '';
    this.name.reset();
    this.id = null;
    this.preview = false;
    this.stepIndex = 0;
    this.startQuiz = false;
  }
  submit(): void {
    if (this.saving) return;
    if (!this.questions.length) {
      this.notifications.error('يرجى إضافة سؤال واحد على الأقل');
      return;
    }

    const isUpdate = this.preview;
    if (isUpdate && this.id === null) {
      this.notifications.error('تعذر حفظ التعديلات؛ أعد تحميل الصفحة');
      return;
    }

    const model: ExamRequest = {
      name: this.subjectName,
      questions: this.questions.map(({ id: _id, ...question }) => question),
    };
    this.saving = true;
    const save = isUpdate
      ? this.docsev.updateSubject(model, this.id!)
      : this.docsev.createSubject(model);

    save.subscribe({
      next: (response: ExamResponse) => {
        this.id = response.id;
        this.questions = this.questions.map((question, index) => ({
          ...question,
          id: response.questions[index]?.id,
        }));
        this.savedQuestions = this.questions.map((question) => ({ ...question }));
        this.preview = true;
        this.stepIndex = 2;
        this.saving = false;
        this.notifications.success(isUpdate ? 'تم حفظ تعديلات الاختبار' : 'تم اضافة الامتحان بنجاح');
      },
      error: () => {
        this.saving = false;
        this.notifications.error('تعذر حفظ الاختبار؛ حاول مرة أخرى');
      },
    });
  }

  delete(index: number) {
    const question = this.questions[index];
    if (!question) return;
    if (this.questions.length === 1) {
      this.notifications.error('يجب أن يحتوي الاختبار على سؤال واحد على الأقل');
      return;
    }
    if (!this.preview) {
      this.questions.splice(index, 1);
      return;
    }
    if (this.id === null || question.id === undefined) {
      this.notifications.error('احفظ التعديلات قبل حذف هذا السؤال');
      return;
    }

    this.docsev.deleteQuestion(this.id, question.id).subscribe({
      next: () => {
        this.questions.splice(index, 1);
        this.savedQuestions = this.questions.map((savedQuestion) => ({ ...savedQuestion }));
        this.notifications.success('تم حذف السؤال بنجاح');
      },
      error: () => this.notifications.error('تعذر حذف السؤال'),
    });
  }
  editQuestion(index: number): void {
    const question = this.questions[index];
    if (!question) return;
    this.correctAns = question.correctAnswer;
    this.questionForm.patchValue({
      question: question.question,
      answer1: question.answer1,
      answer2: question.answer2,
      answer3: question.answer3,
      answer4: question.answer4,
      correctAnswer: question.correctAnswer,
    });
    this.editingIndex = index;
    this.stepIndex = 1;
  }

  correctAnswerText(question: ExamQuestion): string {
    return question[question.correctAnswer] ?? question.correctAnswer;
  }
}
