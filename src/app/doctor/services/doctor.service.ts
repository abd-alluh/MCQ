import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { switchMap } from 'rxjs';
import { ExamRequest, ExamResponse } from '../models/exam.model';

@Injectable({
  providedIn: 'root',
})
export class DoctorService {
  constructor(private http: HttpClient) {}

  createSubject(model: ExamRequest) {
    return this.withCsrf(() => this.http.post<ExamResponse>(`${environment.apiBaseUrl}/exams`, model));
  }
  updateSubject(model: ExamRequest, id: number) {
    return this.withCsrf(() => this.http.put<ExamResponse>(`${environment.apiBaseUrl}/exams/${id}`, model));
  }
  getSubjects() {
    return this.http.get<ExamResponse[]>(`${environment.apiBaseUrl}/exams`);
  }
  deleteSubject(id: number) {
    return this.withCsrf(() => this.http.delete<void>(`${environment.apiBaseUrl}/exams/${id}`));
  }
  showSubject(id: number | string) {
    return this.http.get<ExamResponse>(`${environment.apiBaseUrl}/exams/${id}`);
  }

  deleteQuestion(examId: number | string, questionId: number | string) {
    return this.withCsrf(() => this.http.delete<void>(`${environment.apiBaseUrl}/exams/${examId}/questions/${questionId}`));
  }

  private withCsrf<T>(request: () => import('rxjs').Observable<T>) {
    return this.http.get(`${environment.apiBaseUrl}/auth/csrf`).pipe(switchMap(request));
  }
}
