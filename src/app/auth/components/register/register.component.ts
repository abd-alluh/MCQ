import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NotificationService } from '../../../shared/notification.service';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatButton } from '@angular/material/button';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    ReactiveFormsModule,
    MatFormField,
    MatLabel,
    MatInput,
    RouterLink,
    MatButton,
  ],
})
export class RegisterComponent implements OnInit {
  userform!: FormGroup;
  constructor(
    private fb: FormBuilder,
    private authserv: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private notifications: NotificationService,
  ) {}

  ngOnInit(): void {
    this.createForm();
  }
  createForm() {
    this.userform = this.fb.group({
      userName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
      confirmPassword: ['', Validators.required],
    });
  }
  submit() {
    if (this.userform.invalid || this.userform.value.password !== this.userform.value.confirmPassword) {
      this.userform.markAllAsTouched();
      return;
    }
    const model = {
      userName: this.userform.value.userName,
      email: this.userform.value.email,
      password: this.userform.value.password,
    };
    this.authserv.createUser(model).subscribe({
      next: () => {
        this.notifications.success('تم انشاء الحساب بنجاح', 2000);
        this.authserv.login({ email: model.email, password: model.password }).subscribe({
          next: () => {
            this.router.navigateByUrl(this.route.snapshot.queryParamMap.get('returnUrl') || '/subjects');
          },
          error: () => this.notifications.error('تم إنشاء الحساب، تعذر تسجيل الدخول', 2000),
        });
      },
      error: (error) => {
        this.notifications.error(error.status === 409 ? 'الحساب موجود بالفعل' : 'تعذر إنشاء الحساب', 2000);
      },
    });
  }
}
