import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { AuthService, CurrentUser } from '../../../auth/services/auth.service';
import { MatToolbar } from '@angular/material/toolbar';
import { CommonModule } from '@angular/common';
import { Dir } from '@angular/cdk/bidi';
import { RouterLinkActive, RouterLink } from '@angular/router';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, MatToolbar, Dir, RouterLinkActive, RouterLink],
})
export class NavbarComponent implements OnInit {
  user: CurrentUser | null = null;
  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.authService.user.subscribe((user) => {
      this.user = user;
    });
  }

  logout() {
    this.authService.logout().subscribe(() => {
      this.user = null;
    });
  }
}
