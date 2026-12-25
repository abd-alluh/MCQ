import { Routes } from '@angular/router';
import { LoginComponent } from './auth/components/login/login.component';
import { RegisterComponent } from './auth/components/register/register.component';
import { NewExamComponent } from './doctor/components/new-exam/new-exam.component';
import { StudentsComponent } from './doctor/components/students/students.component';
import { SubjectsComponent } from './doctor/components/subjects/subjects.component';
import { ExamComponent } from './student/components/exam/exam.component';
import { authGuard } from './auth/auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'exam/:id', component: ExamComponent, canActivate: [authGuard] },
  { path: 'students', component: StudentsComponent, canActivate: [authGuard], data: { role: 'doctor' } },
  { path: 'subjects', component: SubjectsComponent, canActivate: [authGuard] },
  { path: 'new-exam', component: NewExamComponent, canActivate: [authGuard], data: { role: 'doctor' } },
  { path: '**', redirectTo: 'login', pathMatch: 'full' },
];
