import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReservationService } from '../../../core/services/reservation.service';
import {
  Reservation,
  ReservationStatus,
} from '../../../core/models/reservation.model';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideCalendar,
  lucideUsers,
  lucideHotel,
  lucideShieldCheck,
  lucideCircleAlert,
  lucideCircleCheck,
  lucideCircleX,
  lucideLoader,
  lucideCreditCard,
  lucideBadgeAlert,
  lucideBadgeCheck,
  lucideBadgeX,
} from '@ng-icons/lucide';

@Component({
  selector: 'app-reservation-history',
  standalone: true,
  imports: [CommonModule, NgIcon],
  providers: [
    provideIcons({
      lucideCalendar,
      lucideUsers,
      lucideHotel,
      lucideShieldCheck,
      lucideCircleAlert,
      lucideCircleCheck,
      lucideCircleX,
      lucideLoader,
      lucideCreditCard,
      lucideBadgeAlert,
      lucideBadgeCheck,
      lucideBadgeX,
    }),
  ],
  templateUrl: './history.component.html',
  styleUrl: './history.component.css',
})
export class ReservationHistoryComponent implements OnInit {
  private reservationService = inject(ReservationService);

  reservations = signal<Reservation[]>([]);
  isLoading = signal(false);

  ngOnInit() {
    this.loadHistory();
  }

  loadHistory() {
    this.isLoading.set(true);
    this.reservationService.getReservationHistory().subscribe({
      next: (data) => {
        this.reservations.set(data);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }

  isCancelable(reservation: Reservation): boolean {
    if (reservation.status !== ReservationStatus.BUSY) return false;

    const now = new Date();
    const startDate = new Date(reservation.startDate);
    const diffInDays =
      (startDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);

    return diffInDays > 3;
  }

  getStatusLabel(status: ReservationStatus | string): string {
    switch (status) {
      case ReservationStatus.BUSY:
        return 'Reserva Confirmada';
      case ReservationStatus.CANCELLED:
        return 'Cancelada';
      case ReservationStatus.FREE:
        return 'Concluída';
      default:
        return status;
    }
  }

  onCancel(id: string) {
    if (!confirm('Tem certeza que deseja cancelar esta reserva?')) return;

    this.reservationService.cancelReservation(id).subscribe({
      next: () => this.loadHistory(),
      error: (err) => alert(err.error?.message || 'Erro ao cancelar.'),
    });
  }
}
