import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { BookingDetails, BookingStateService } from '../../core/services/booking-state.service';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideArrowLeft,
  lucideCalendar,
  lucideUsers,
  lucideMapPin,
  lucideCheck,
  lucideCreditCard,
  lucideShieldCheck,
  lucideHotel
} from '@ng-icons/lucide';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgIcon],
  providers: [
    provideIcons({
      lucideArrowLeft,
      lucideCalendar,
      lucideUsers,
      lucideMapPin,
      lucideCheck,
      lucideCreditCard,
      lucideShieldCheck,
      lucideHotel
    })
  ],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css'
})
export class CheckoutComponent implements OnInit {
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private bookingStateService = inject(BookingStateService);

  bookingDetails: BookingDetails | null = null;
  checkoutForm!: FormGroup;
  isConfirmed: boolean = false;
  confirmationCode: string = '';

  ngOnInit(): void {
    this.bookingDetails = this.bookingStateService.getBookingDetails();
    this.initForm();
  }

  initForm(): void {
    this.checkoutForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required]],
      cpf: ['', [Validators.required]],
      paymentMethod: ['credit_card', [Validators.required]]
    });
  }

  onBack(): void {
    if (this.bookingDetails?.hotel?.id) {
      this.router.navigate(['/hotel', this.bookingDetails.hotel.id]);
    } else {
      this.router.navigate(['/']);
    }
  }

  onSubmit(): void {
    if (this.checkoutForm.invalid) {
      this.checkoutForm.markAllAsTouched();
      return;
    }

    this.confirmationCode = 'RES-' + Math.random().toString(36).substring(2, 9).toUpperCase();
    this.isConfirmed = true;
  }

  finishAndGoHome(): void {
    this.bookingStateService.clearBookingDetails();
    this.router.navigate(['/']);
  }
}
