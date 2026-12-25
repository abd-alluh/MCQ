import { ExamComponent } from './exam.component';
import { ActivatedRoute } from '@angular/router';
import { DoctorService } from '../../../doctor/services/doctor.service';
import { AuthService } from '../../../auth/services/auth.service';
import { NotificationService } from '../../../shared/notification.service';
import { EMPTY } from 'rxjs';

describe('ExamComponent', () => {
  it('reads the subject ID from the route', () => {
    const route = {
      snapshot: { paramMap: { get: () => 'subject-id' } },
    } as unknown as ActivatedRoute;
    const doctorService = { showSubject: () => EMPTY, deleteQuestion: () => EMPTY } as unknown as DoctorService;
    const authService = { getRole: () => EMPTY } as unknown as AuthService;
    const component = new ExamComponent(
      route,
      doctorService,
      {} as NotificationService,
      authService
    );

    expect(component.id).toBe('subject-id');
  });
});
