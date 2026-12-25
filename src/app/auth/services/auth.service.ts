import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, map, of, switchMap } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface CurrentUser {
  id: number;
  userName: string;
  email: string;
  role: 'students' | 'doctor';
}

export interface ExamAttempt {
  id: number;
  examId: number;
  examName: string;
  score: number;
  total: number;
  submittedAt: string;
}

export interface StudentResult {
  studentId: number;
  userName: string;
  email: string;
  examId: number;
  examName: string;
  score: number;
  total: number;
  submittedAt: string;
}

interface ApiUser {
  id: number;
  userName: string;
  email: string;
  role: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly user = new BehaviorSubject<CurrentUser | null>(null);

  constructor(private http: HttpClient) {}

  createUser(model: { userName: string; email: string; password: string }) {
    return this.withCsrf(() => this.http.post<ApiUser>(`${environment.apiBaseUrl}/auth/register`, model));
  }

  login(model: { email: string; password: string }) {
    return this.withCsrf(() => this.http.post<ApiUser>(`${environment.apiBaseUrl}/auth/login`, model)).pipe(
      map((user) => this.normalizeUser(user)),
      map((user) => {
        this.user.next(user);
        return user;
      }),
    );
  }

  getRole() {
    return this.http.get(`${environment.apiBaseUrl}/auth/csrf`).pipe(
      switchMap(() => this.http.get<ApiUser>(`${environment.apiBaseUrl}/auth/me`)),
      map((user) => this.normalizeUser(user)),
      map((user) => {
        this.user.next(user);
        return user;
      }),
      catchError(() => {
        this.user.next(null);
        return of(null);
      }),
    );
  }

  logout() {
    return this.withCsrf(() => this.http.post(`${environment.apiBaseUrl}/auth/logout`, {})).pipe(
      map(() => {
        this.user.next(null);
      }),
    );
  }

  getResults() {
    return this.http.get<StudentResult[]>(`${environment.apiBaseUrl}/results`);
  }

  getMyAttempts() {
    return this.http.get<ExamAttempt[]>(`${environment.apiBaseUrl}/attempts/me`);
  }

  submitAttempt(examId: number | string, answers: Array<{ questionId: number; answer: string }>) {
    return this.withCsrf(() => this.http.post<ExamAttempt>(`${environment.apiBaseUrl}/exams/${examId}/attempts`, { answers }));
  }

  private withCsrf<T>(request: () => import('rxjs').Observable<T>) {
    return this.http.get(`${environment.apiBaseUrl}/auth/csrf`).pipe(switchMap(request));
  }

  private normalizeUser(user: ApiUser): CurrentUser {
    return { ...user, role: user.role === 'DOCTOR' ? 'doctor' : 'students' };
  }
}
