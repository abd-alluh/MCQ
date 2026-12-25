import { StudentsComponent } from './students.component';
import { AuthService } from '../../../auth/services/auth.service';
import { of } from 'rxjs';

describe('StudentsComponent', () => {
  it('renders results returned by the backend', () => {
    const authService = {
      getResults: () => of([{ userName: 'Student', examName: 'Science', score: 2, total: 3 }]),
    } as unknown as AuthService;
    const component = new StudentsComponent(authService);

    expect(component.datatable).toEqual([
      { userName: 'Student', subjectName: 'Science', score: '2 / 3' },
    ]);
  });
});
