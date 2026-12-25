import { SubjectsComponent } from './subjects.component';
import { DoctorService } from '../../services/doctor.service';
import { AuthService } from '../../../auth/services/auth.service';

describe('SubjectsComponent', () => {
  it('starts with an empty subject list', () => {
    const component = new SubjectsComponent(
      {} as DoctorService,
      {} as AuthService
    );

    expect(component.subjects).toEqual([]);
  });
});
