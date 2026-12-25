import { NavbarComponent } from './navbar.component';
import { AuthService, CurrentUser } from '../../../auth/services/auth.service';
import { Subject } from 'rxjs';

describe('NavbarComponent', () => {
  it('receives the current user from AuthService', () => {
    const user = new Subject<CurrentUser | null>();
    const component = new NavbarComponent({ user } as AuthService);
    const currentUser: CurrentUser = { id: 1, userName: 'Student', email: 'student@example.test', role: 'students' };

    component.ngOnInit();
    user.next(currentUser);

    expect(component.user).toBe(currentUser);
  });
});
