import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReservationService } from '../../../core/services/reservation.service';
import { HotelService } from '../../../core/services/hotel.service';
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
  lucideX,
  lucideCheck,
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
      lucideX,
      lucideCheck,
    }),
  ],
  templateUrl: './history.component.html',
  styleUrl: './history.component.css',
})
export class ReservationHistoryComponent implements OnInit {
  private reservationService = inject(ReservationService);
  private hotelService = inject(HotelService);

  reservations = signal<Reservation[]>([]);
  hotelsMap = new Map<string, string>();
  isLoading = signal(false);

  showCancelModal = signal(false);
  selectedReservationToCancel = signal<Reservation | null>(null);
  isCancelling = signal(false);
  cancelErrorMessage = signal<string | null>(null);

  ngOnInit() {
    this.loadHotelsAndHistory();
  }

  loadHotelsAndHistory() {
    this.isLoading.set(true);

    // Fetch hotels list to resolve names by hotelId
    this.hotelService.getHotels().subscribe({
      next: (hotels) => {
        hotels.forEach((hotel) => {
          const key = hotel.id || (hotel as any)._id;
          if (key) {
            this.hotelsMap.set(key, hotel.name);
          }
        });
        this.loadHistory();
      },
      error: () => {
        this.loadHistory();
      },
    });
  }

  loadHistory() {
    this.reservationService.getReservationHistory().subscribe({
      next: (data) => {
        this.reservations.set(data);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }

  getHotelName(reservation: Reservation): string {
    if ((reservation as any).hotel?.name) {
      return (reservation as any).hotel.name;
    }
    if (reservation.hotelId && this.hotelsMap.has(reservation.hotelId)) {
      return this.hotelsMap.get(reservation.hotelId)!;
    }
    return 'Reserva de Hotel';
  }

  getReservationId(reservation: Reservation): string {
    const id = reservation.id || (reservation as any)._id || '';
    return id;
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
        return 'CONFIRMADA';
      case ReservationStatus.CANCELLED:
        return 'CANCELADA';
      case ReservationStatus.FREE:
        return 'CONCLUÍDA';
      default:
        return (status || '').toUpperCase();
    }
  }

  openCancelModal(reservation: Reservation) {
    this.selectedReservationToCancel.set(reservation);
    this.cancelErrorMessage.set(null);
    this.showCancelModal.set(true);
  }

  closeCancelModal() {
    this.showCancelModal.set(false);
    this.selectedReservationToCancel.set(null);
    this.cancelErrorMessage.set(null);
  }

  executeCancelReservation() {
    const target = this.selectedReservationToCancel();
    if (!target) return;

    const id = this.getReservationId(target);
    if (!id) return;

    this.isCancelling.set(true);
    this.cancelErrorMessage.set(null);

    this.reservationService.cancelReservation(id).subscribe({
      next: () => {
        this.isCancelling.set(false);
        this.closeCancelModal();
        this.loadHistory();
      },
      error: (err) => {
        this.isCancelling.set(false);
        this.cancelErrorMessage.set(
          err.error?.message || 'Erro ao processar solicitação de cancelamento.',
        );
      },
    });
  }
}
