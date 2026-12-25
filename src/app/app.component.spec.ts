import { AppComponent } from './app.component';
import { AuthService } from './auth/services/auth.service';
import { Subject } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { NotificationService } from './shared/notification.service';

describe('AppComponent', () => {
  it('loads the current role into the shared user subject', async () => {
    const role = { role: 'students', userName: 'Student' };
    const roleResponse = new Subject<unknown>();
    const user = new Subject<unknown>();
    spyOn(user, 'next').and.callThrough();
    const authService = {
      getRole: jasmine.createSpy('getRole').and.returnValue(roleResponse),
      user,
    } as unknown as AuthService;
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: NotificationService, useValue: {} },
        provideHttpClient(),
        provideRouter([]),
        provideAnimationsAsync(),
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    roleResponse.next(role);
    fixture.detectChanges();

    expect(authService.getRole).toHaveBeenCalled();
    expect(user.next).toHaveBeenCalledWith(role);
    expect(fixture.nativeElement.querySelector('.username').textContent).toContain('Student');
  });
});
