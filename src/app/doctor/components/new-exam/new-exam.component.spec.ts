import { NewExamComponent } from './new-exam.component';
import { FormBuilder } from '@angular/forms';
import { DoctorService } from '../../services/doctor.service';
import { NotificationService } from '../../../shared/notification.service';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { MatRadioChange } from '@angular/material/radio';
import { ExamResponse } from '../../models/exam.model';

describe('NewExamComponent', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NewExamComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideAnimationsAsync(),
        { provide: NotificationService, useValue: { success: jasmine.createSpy('success'), error: jasmine.createSpy('error') } },
      ],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('creates a form requiring all question text and answers', () => {
    const component = new NewExamComponent(
      new FormBuilder(),
      {} as NotificationService,
      {} as DoctorService
    );

    component.createForm();

    expect(component.questionForm.invalid).toBeTrue();
    component.questionForm.patchValue({
      question: 'Question?',
      answer1: 'A',
      answer2: 'B',
      answer3: 'C',
      answer4: 'D',
    });
    expect(component.questionForm.valid).toBeTrue();
  });

  it('persists edits made after creating an exam and stays on the form when an update fails', () => {
    const fixture = TestBed.createComponent(NewExamComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.name.setValue('قواعد البيانات');
    component.start();
    component.questionForm.setValue({
      question: 'ما وظيفة المفتاح الأساسي؟',
      answer1: 'تمييز السجل',
      answer2: 'تنسيق الجدول',
      answer3: 'حذف البيانات',
      answer4: 'تشفير الجدول',
      correctAnswer: 'answer1',
    });
    component.getCorrect({ value: 'answer1' } as MatRadioChange);
    component.addQuestion();
    component.submit();

    http.expectOne('/api/auth/csrf').flush({ token: 'csrf-token' });
    const create = http.expectOne('/api/exams');
    expect(create.request.method).toBe('POST');
    expect(create.request.body.name).toBe('قواعد البيانات');
    create.flush({
      id: 41,
      name: 'قواعد البيانات',
      questions: [{ id: 101, question: 'ما وظيفة المفتاح الأساسي؟', answer1: 'تمييز السجل', answer2: 'تنسيق الجدول', answer3: 'حذف البيانات', answer4: 'تشفير الجدول' }],
    } satisfies ExamResponse);

    expect(component.stepIndex).toBe(2);
    expect(component.questions[0].id).toBe(101);
    component.editQuestion(0);
    component.questionForm.patchValue({ question: 'كيف نميز كل سجل؟' });
    component.addQuestion();
    component.submit();

    http.expectOne('/api/auth/csrf').flush({ token: 'csrf-token' });
    const update = http.expectOne('/api/exams/41');
    expect(update.request.method).toBe('PUT');
    expect(update.request.body.questions[0].question).toBe('كيف نميز كل سجل؟');
    expect(update.request.body.questions[0].correctAnswer).toBe('answer1');
    update.flush({ status: 500, statusText: 'Server error' }, { status: 500, statusText: 'Server error' });

    expect(component.stepIndex).toBe(1);
    expect(component.saving).toBeFalse();
    expect(component.questions[0].question).toBe('كيف نميز كل سجل؟');

    component.back();
    expect(component.stepIndex).toBe(2);
    expect(component.questions[0].question).toBe('ما وظيفة المفتاح الأساسي؟');
    component.editQuestion(0);
    component.questionForm.patchValue({ question: 'كيف نميز كل سجل؟' });
    component.addQuestion();
    component.submit();
    http.expectOne('/api/auth/csrf').flush({ token: 'csrf-token' });
    const retry = http.expectOne('/api/exams/41');
    expect(retry.request.method).toBe('PUT');
    retry.flush({
      id: 41,
      name: 'قواعد البيانات',
      questions: [{ id: 102, question: 'كيف نميز كل سجل؟', answer1: 'تمييز السجل', answer2: 'تنسيق الجدول', answer3: 'حذف البيانات', answer4: 'تشفير الجدول' }],
    } satisfies ExamResponse);

    expect(component.stepIndex).toBe(2);
    expect(component.questions[0].id).toBe(102);
    expect(component.saving).toBeFalse();
  });
});
