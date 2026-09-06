import { Component, OnInit, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import {
  BookingDetails,
  BookingStateService,
} from '../../core/services/booking-state.service';
import { DiscountCalculatorService } from '../../core/services/discount-calculator.service';
import {
  dateRangeValidator,
  minSelectedRoomsValidator,
  cpfValidator,
  phoneValidator,
  formatCPF,
  formatPhone,
} from '../../features/reservation/reservation.validators';
import { ReservationService } from '../../core/services/reservation.service';
import { RoomService } from '../../core/services/room.service';
import { AuthService } from '../../core/services/auth.service';
import { Room } from '../../core/models/room.model';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideArrowLeft,
  lucideCalendar,
  lucideUsers,
  lucideMapPin,
  lucideCheck,
  lucideCreditCard,
  lucideShieldCheck,
  lucideHotel,
  lucideLoader,
  lucideCircleAlert,
  lucideLogIn,
  lucideTag,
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
      lucideHotel,
      lucideLoader,
      lucideCircleAlert,
      lucideLogIn,
      lucideTag,
    }),
  ],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css',
})
export class CheckoutComponent implements OnInit {
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private bookingStateService = inject(BookingStateService);
  private reservationService = inject(ReservationService);
  private roomService = inject(RoomService);
  private discountCalculatorService = inject(DiscountCalculatorService);
  public authService = inject(AuthService);

  bookingDetails: BookingDetails | null = null;
  checkoutForm!: FormGroup;
  isConfirmed: boolean = false;
  confirmationCode: string = '';
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);
  readonly isSubmitted = signal<boolean>(false);

  constructor() {
    effect(() => {
      const user = this.authService.currentUser();
      if (user && this.checkoutForm) {
        const currentName = this.checkoutForm.get('fullName')?.value;
        const currentEmail = this.checkoutForm.get('email')?.value;

        if (!currentName) {
          this.checkoutForm.patchValue({ fullName: user.username });
        }
        if (!currentEmail) {
          this.checkoutForm.patchValue({ email: user.email });
        }
      }
    });
  }

  ngOnInit(): void {
    this.bookingDetails = this.bookingStateService.getBookingDetails();
    this.initForm();
  }

  initForm(): void {
    const user = this.authService.currentUser();
    const initialPhone = formatPhone(
      this.bookingDetails?.guestInfo?.phone || '',
    );
    const initialCpf = formatCPF(this.bookingDetails?.guestInfo?.cpf || '');
    const initialChildren =
      this.bookingDetails?.childrenUnder5Count ??
      this.bookingDetails?.children ??
      0;

    this.checkoutForm = this.fb.group(
      {
        fullName: [
          this.bookingDetails?.guestInfo?.fullName || user?.username || '',
          [Validators.required, Validators.minLength(3)],
        ],
        email: [
          this.bookingDetails?.guestInfo?.email || user?.email || '',
          [Validators.required, Validators.email],
        ],
        phone: [initialPhone, [Validators.required, phoneValidator()]],
        cpf: [initialCpf, [Validators.required, cpfValidator()]],
        checkIn: [this.bookingDetails?.checkIn || '', [Validators.required]],
        checkOut: [this.bookingDetails?.checkOut || '', [Validators.required]],
        adults: [
          this.bookingDetails?.adults ?? 1,
          [Validators.required, Validators.min(1)],
        ],
        childrenUnder5Count: [
          initialChildren,
          [Validators.required, Validators.min(0)],
        ],
        children: [
          initialChildren,
          [Validators.required, Validators.min(0)],
        ],
        selectedRooms: [
          this.bookingDetails?.selectedRooms || [],
          [minSelectedRoomsValidator(1)],
        ],
        paymentMethod: [
          this.bookingDetails?.guestInfo?.paymentMethod || 'credit_card',
          [Validators.required],
        ],
      },
      { validators: dateRangeValidator() },
    );

    this.updateBookingDetailsFromForm();
    this.checkoutForm.valueChanges.subscribe((vals) => {
      // Sync childrenUnder5Count and children controls if one changes
      if (vals.childrenUnder5Count !== undefined && vals.children !== vals.childrenUnder5Count) {
        this.checkoutForm.get('children')?.setValue(vals.childrenUnder5Count, { emitEvent: false });
      }
      this.updateBookingDetailsFromForm();
    });
  }

  get totalAdultCapacity(): number {
    return (
      this.bookingDetails?.selectedRooms?.reduce(
        (sum, room) => sum + (room.adultCapacity || 0),
        0,
      ) || 0
    );
  }

  get totalChildCapacity(): number {
    return (
      this.bookingDetails?.selectedRooms?.reduce(
        (sum, room) => sum + (room.childcapacity || 0),
        0,
      ) || 0
    );
  }

  updateBookingDetailsFromForm(): void {
    if (!this.bookingDetails) return;

    const checkIn = this.checkoutForm.get('checkIn')?.value || '';
    const checkOut = this.checkoutForm.get('checkOut')?.value || '';
    const adults = Number(this.checkoutForm.get('adults')?.value) || 1;
    const childrenUnder5Count =
      Number(this.checkoutForm.get('childrenUnder5Count')?.value) || 0;

    const maxAdults = this.totalAdultCapacity;
    const maxChildren = this.totalChildCapacity;

    let hasCapacityError = false;
    if (maxAdults > 0 && adults > maxAdults) {
      this.checkoutForm.get('adults')?.setErrors({ capacityExceeded: true });
      this.errorMessage.set(
        `A quantidade de adultos (${adults}) excede a capacidade total máxima dos quartos selecionados (${maxAdults} adulto(s)).`,
      );
      hasCapacityError = true;
    } else if (this.checkoutForm.get('adults')?.hasError('capacityExceeded')) {
      this.checkoutForm.get('adults')?.setErrors(null);
    }

    if (maxChildren >= 0 && childrenUnder5Count > maxChildren) {
      this.checkoutForm
        .get('childrenUnder5Count')
        ?.setErrors({ capacityExceeded: true });
      if (!hasCapacityError) {
        this.errorMessage.set(
          `A quantidade de crianças (${childrenUnder5Count}) excede a capacidade total máxima dos quartos selecionados (${maxChildren} criança(s)).`,
        );
      }
      hasCapacityError = true;
    } else if (
      this.checkoutForm
        .get('childrenUnder5Count')
        ?.hasError('capacityExceeded')
    ) {
      this.checkoutForm.get('childrenUnder5Count')?.setErrors(null);
    }

    let nights = this.bookingDetails.nights;
    if (checkIn && checkOut) {
      const inDate = new Date(checkIn);
      const outDate = new Date(checkOut);
      if (!isNaN(inDate.getTime()) && !isNaN(outDate.getTime()) && outDate > inDate) {
        const diffTime = Math.abs(outDate.getTime() - inDate.getTime());
        nights = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      }
    }

    const pricePerNightSum = this.bookingDetails.selectedRooms.reduce(
      (sum, room) => sum + room.pricePerNight,
      0,
    );
    const baseCost = pricePerNightSum * (nights || 1);

    const discountRes = this.discountCalculatorService.calculateDiscount(
      baseCost,
      adults,
      childrenUnder5Count,
      checkIn,
      checkOut,
      this.bookingDetails.hotel,
    );

    this.bookingDetails = {
      ...this.bookingDetails,
      checkIn,
      checkOut,
      adults,
      childrenUnder5Count,
      children: childrenUnder5Count,
      nights,
      baseCost: discountRes.baseCost,
      discountAmount: discountRes.discountAmount,
      totalPrice: discountRes.totalPrice,
      appliedPromotion: discountRes.appliedPromotion,
    };

    if (checkIn && checkOut && this.bookingDetails.hotel?.id) {
      const inDate = new Date(checkIn);
      const outDate = new Date(checkOut);
      if (!isNaN(inDate.getTime()) && !isNaN(outDate.getTime()) && outDate > inDate) {
        this.roomService
          .getRoomsByHotelId(this.bookingDetails.hotel.id, checkIn, checkOut)
          .subscribe({
            next: (availableRooms: Room[]) => {
              const availableIds = new Set(availableRooms.map((r) => r.id));
              const hasOccupiedRoom = this.bookingDetails?.selectedRooms.some(
                (room) => !availableIds.has(room.id),
              );
              if (hasOccupiedRoom) {
                this.errorMessage.set(
                  'Um ou mais quartos selecionados já possuem reserva para as datas informadas.',
                );
              } else if (
                !hasCapacityError &&
                this.errorMessage() ===
                  'Um ou mais quartos selecionados já possuem reserva para as datas informadas.'
              ) {
                this.errorMessage.set(null);
              }
            },
          });
      }
    }
  }

  onPhoneInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const formatted = formatPhone(input.value);
    input.value = formatted;
    this.checkoutForm.get('phone')?.setValue(formatted, { emitEvent: false });
  }

  onCpfInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const formatted = formatCPF(input.value);
    input.value = formatted;
    this.checkoutForm.get('cpf')?.setValue(formatted, { emitEvent: false });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.checkoutForm.get(fieldName);
    if (!field) return false;
    return !!(
      field.invalid &&
      (field.touched || field.dirty || this.isSubmitted())
    );
  }

  isDateRangeInvalid(): boolean {
    return (
      this.checkoutForm.hasError('dateRangeInvalid') &&
      (this.checkoutForm.get('checkIn')?.touched ||
        this.checkoutForm.get('checkOut')?.touched ||
        this.isSubmitted())
    );
  }

  onBack(): void {
    if (this.bookingDetails?.hotel?.id) {
      this.router.navigate(['/hotel', this.bookingDetails.hotel.id]);
    } else {
      this.router.navigate(['/']);
    }
  }

  goToLogin(): void {
    this.router.navigate(['/login'], {
      queryParams: { returnUrl: '/checkout' },
    });
  }

  onSubmit(): void {
    this.isSubmitted.set(true);
    this.checkoutForm.markAllAsTouched();

    if (!this.authService.currentUser()) {
      this.errorMessage.set(
        'Você precisa estar logado na aplicação para continuar e realizar o pagamento.',
      );
      return;
    }

    if (this.checkoutForm.invalid || !this.bookingDetails) {
      this.errorMessage.set(
        'Por favor, preencha todos os campos obrigatórios corretamente antes de prosseguir.',
      );
      return;
    }

    if (this.errorMessage()) {
      return;
    }

    this.updateBookingDetailsFromForm();

    if (!this.bookingDetails) return;

    this.bookingStateService.setBookingDetails({
      ...this.bookingDetails,
      guestInfo: this.checkoutForm.value,
    });

    this.router.navigate(['/reservation-summary']);
  }

  finishAndGoHome(): void {
    this.bookingStateService.clearBookingDetails();
    this.router.navigate(['/']);
  }
}
