import {Component, inject} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {Button} from './shared/components/button/button';
import {AuthService} from './core/services/auth.service';
import {LayoutComponent} from './layout/layout/layout.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Button, LayoutComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'client';
  private authService = inject(AuthService);

  login() {
    this.authService.login();
  }
}
