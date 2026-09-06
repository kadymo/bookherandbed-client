import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  BookingStateService,
  BookingDetails,
} from '../../core/services/booking-state.service';
import { ReservationService } from '../../core/services/reservation.service';
import { AuthService } from '../../core/services/auth.service';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideArrowLeft,
  lucideCalendar,
  lucideUsers,
  lucideMapPin,
  lucideHotel,
  lucideLoader,
  lucideUser,
  lucideMail,
  lucideCreditCard,
  lucideShieldCheck,
  lucideCircleAlert,
  lucideCircleCheck,
  lucideTag,
  lucideX,
  lucideCheck,
} from '@ng-icons/lucide';

@Component({
  selector: 'app-reservation-summary',
  standalone: true,
  imports: [CommonModule, NgIcon],
  providers: [
    provideIcons({
      lucideArrowLeft,
      lucideCalendar,
      lucideUsers,
      lucideMapPin,
      lucideHotel,
      lucideLoader,
      lucideUser,
      lucideMail,
      lucideCreditCard,
      lucideShieldCheck,
      lucideCircleAlert,
      lucideCircleCheck,
      lucideTag,
      lucideX,
      lucideCheck,
    }),
  ],
  templateUrl: './reservation-summary.component.html',
  styleUrl: './reservation-summary.component.css',
})
export class ReservationSummaryComponent implements OnInit {
  private bookingStateService = inject(BookingStateService);
  private reservationService = inject(ReservationService);
  private authService = inject(AuthService);
  public router = inject(Router);

  bookingDetails = signal<BookingDetails | null>(null);
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);

  showConfirmModal = signal(false);
  showSuccessModal = signal(false);

  ngOnInit() {
    this.bookingDetails.set(this.bookingStateService.getBookingDetails());
  }

  onCancel() {
    this.bookingStateService.clearBookingDetails();
    this.router.navigate(['/']);
  }

  openConfirmModal() {
    this.showConfirmModal.set(true);
  }

  closeConfirmModal() {
    this.showConfirmModal.set(false);
  }

  executeConfirmReservation() {
    const details = this.bookingDetails();
    const user = this.authService.currentUser();
    if (!details || !user) return;

    this.isLoading.set(true);
    this.errorMessage.set(null);

    const childrenCount = details.childrenUnder5Count ?? details.children ?? 0;
    const reservationRequest = {
      userId: user.id,
      hotelId: details.hotel.id,
      roomIds: details.selectedRooms.map((r) => r.id),
      startDate: details.checkIn,
      endDate: details.checkOut,
      baseCost: details.baseCost || details.totalPrice,
      adultCount: details.adults.toString(),
      childrenUnder5Count: childrenCount,
      childCount: childrenCount.toString(),
    };

    this.reservationService.createReservation(reservationRequest).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.showConfirmModal.set(false);
        this.showSuccessModal.set(true);
        this.bookingStateService.clearBookingDetails();
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(
          err.error?.message || 'Erro ao confirmar reserva.',
        );
      },
    });
  }

  goToProfileReservations() {
    this.showSuccessModal.set(false);
    this.router.navigate(['/profile']);
  }

  goToHome() {
    this.showSuccessModal.set(false);
    this.router.navigate(['/']);
  }
}
