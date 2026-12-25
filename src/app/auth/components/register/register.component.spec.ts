import { RegisterComponent } from './register.component';
import { FormBuilder } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { ActivatedRoute, Router } from '@angular/router';
import { NotificationService } from '../../../shared/notification.service';

describe('RegisterComponent', () => {
  it('validates email synchronously without a runtime validator error', () => {
    const component = new RegisterComponent(
      new FormBuilder(),
      {} as AuthService,
      {} as Router,
      { snapshot: { queryParamMap: { get: () => null } } } as unknown as ActivatedRoute,
      {} as NotificationService
    );

    component.createForm();
    const email = component.userform.controls['email'];

    email.setValue('not-an-email');
    expect(email.hasError('email')).toBeTrue();

    email.setValue('student@example.com');
    expect(email.valid).toBeTrue();
  });
});
