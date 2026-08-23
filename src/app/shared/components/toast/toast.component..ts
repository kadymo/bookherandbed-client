import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../../core/services/notification.service';
import { Button } from '../button/button';
@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule, Button],
  templateUrl: './toast.component.html',
  styleUrl: './toast.component.css',
})
export class ToastComponent {
  notification = inject(NotificationService);
}
