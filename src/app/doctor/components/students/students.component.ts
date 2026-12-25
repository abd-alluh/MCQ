import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { AuthService, StudentResult } from '../../../auth/services/auth.service';
import {
  MatTable,
  MatColumnDef,
  MatHeaderCellDef,
  MatHeaderCell,
  MatCellDef,
  MatCell,
  MatHeaderRowDef,
  MatHeaderRow,
  MatRowDef,
  MatRow,
} from '@angular/material/table';

@Component({
  selector: 'app-students',
  templateUrl: './students.component.html',
  styleUrls: ['./students.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    MatTable,
    MatColumnDef,
    MatHeaderCellDef,
    MatHeaderCell,
    MatCellDef,
    MatCell,
    MatHeaderRowDef,
    MatHeaderRow,
    MatRowDef,
    MatRow,
  ],
})
export class StudentsComponent implements OnInit {
  displayedColumns: string[];
  datatable: Array<{ userName: string; subjectName: string; score: string }> = [];
  constructor(private authService: AuthService) {
    this.displayedColumns = ['position', 'userName', 'subjectName', 'score'];
    this.getStudents();
  }

  ngOnInit(): void {}

  getStudents() {
    this.authService.getResults().subscribe((results) => {
      this.datatable = results.map((result) => ({
        userName: result.userName,
        subjectName: result.examName,
        score: `${result.score} / ${result.total}`,
      }));
    });
  }
}
