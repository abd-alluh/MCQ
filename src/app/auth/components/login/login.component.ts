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
import { MatRadioChange, MatRadioGroup, MatRadioButton } from '@angular/material/radio';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatButton } from '@angular/material/button';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    ReactiveFormsModule,
    MatRadioGroup,
    MatRadioButton,
    MatFormField,
    MatLabel,
    MatInput,
    RouterLink,
    MatButton,
  ],
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  type: string = 'students';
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
    this.loginForm = this.fb.group({
      type: [this.type],
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
    });
  }
  getRole(event: MatRadioChange) {
    this.type = String(event.value);
  }

  login() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.authserv.login({ email: this.loginForm.value.email, password: this.loginForm.value.password }).subscribe({
      next: (user) => {
        if (user.role !== this.type) {
          this.authserv.logout().subscribe();
          this.notifications.error('نوع الحساب لا يطابق الاختيار', 2000);
          return;
        }
        this.notifications.success('تم التسجيل بنجاح', 2000);
        this.router.navigateByUrl(this.route.snapshot.queryParamMap.get('returnUrl') || '/subjects');
      },
      error: () => {
        this.notifications.error('الايميل أو كلمة المرور خطأ', 2000);
      },
    });
  }
}
