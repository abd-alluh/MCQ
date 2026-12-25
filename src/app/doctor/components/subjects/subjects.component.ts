import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { DoctorService } from '../../services/doctor.service';
import { AuthService, CurrentUser } from '../../../auth/services/auth.service';
import { ExamResponse } from '../../models/exam.model';
import { MatButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-subjects',
  templateUrl: './subjects.component.html',
  styleUrls: ['./subjects.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [MatButton, RouterLink],
})
export class SubjectsComponent implements OnInit {
  constructor(
    private docServ: DoctorService,
    private authServ: AuthService,
  ) {}
  subjects: ExamResponse[] = [];
  user: CurrentUser | null = null;

  ngOnInit(): void {
    this.getSubjects();
    this.getRole();
  }

  getSubjects(): void {
    this.docServ.getSubjects().subscribe((subjects) => {
      this.subjects = subjects;
    });
  }

  getRole() {
    this.authServ.getRole().subscribe((user) => {
      this.user = user;
    });
  }
  deleteSubject(id: number) {
    this.docServ.deleteSubject(id).subscribe({
      next: () => {
      this.getSubjects();
      },
    });
  }
}
