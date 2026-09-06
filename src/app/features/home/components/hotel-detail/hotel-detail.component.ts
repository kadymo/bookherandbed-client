import { Component, Input, Output, EventEmitter, inject, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Hotel } from '../../../../core/models/hotel.model';
import { Room, RoomType } from '../../../../core/models/room.model';
import { BookingStateService } from '../../../../core/services/booking-state.service';
import { RoomService } from '../../../../core/services/room.service';
import { DiscountCalculatorService, DiscountResult } from '../../../../core/services/discount-calculator.service';
import { PromotionBadgeComponent } from '../promotion-badge/promotion-badge.component';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideMapPin,
  lucideTag,
  lucideStar,
  lucideUsers,
  lucideUser,
  lucideArrowLeft,
  lucideCheck,
  lucideCalendar,
  lucideFilter,
  lucideInfo,
  lucideX,
  lucideShoppingBag,
  lucideSparkles,
  lucideGift
} from '@ng-icons/lucide';

@Component({
  selector: 'app-hotel-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, PromotionBadgeComponent, NgIcon],
  providers: [
    provideIcons({
      lucideMapPin,
      lucideTag,
      lucideStar,
      lucideUsers,
      lucideUser,
      lucideArrowLeft,
      lucideCheck,
      lucideCalendar,
      lucideFilter,
      lucideInfo,
      lucideX,
      lucideShoppingBag,
      lucideSparkles,
      lucideGift
    })
  ],
  templateUrl: './hotel-detail.component.html',
  styleUrl: './hotel-detail.component.css'
})
export class HotelDetailComponent implements OnInit, OnChanges {
  @Input({ required: true }) hotel!: Hotel;
  @Input() rooms: Room[] = [];
  @Output() back = new EventEmitter<void>();

  private router = inject(Router);
  private bookingStateService = inject(BookingStateService);
  private roomService = inject(RoomService);
  public discountCalculatorService = inject(DiscountCalculatorService);

  // Form Filter Fields
  filterCheckIn: string = '';
  filterCheckOut: string = '';
  filterAdults: number = 1;
  filterChildren: number = 0;

  // Filter Applied State
  isFilterApplied: boolean = false;
  appliedNights: number = 0;
  appliedAdults: number = 1;
  appliedChildren: number = 0;
  appliedCheckIn: string = '';
  appliedCheckOut: string = '';

  // Room Selection State
  selectedRooms: Room[] = [];

  // Loading State for Rooms
  isLoadingRooms: boolean = false;

  // Modal
  showNoticeModal: boolean = false;
  filterErrorMessage: string | null = null;

  ngOnInit(): void {
    this.restoreStateIfAvailable();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['hotel'] || changes['rooms']) {
      this.restoreStateIfAvailable();
    }
  }

  private restoreStateIfAvailable(): void {
    const details = this.bookingStateService.getBookingDetails();
    if (details && details.hotel?.id === this.hotel?.id) {
      this.filterCheckIn = details.checkIn || '';
      this.filterCheckOut = details.checkOut || '';
      this.filterAdults = details.adults || 1;
      this.filterChildren = details.childrenUnder5Count ?? details.children ?? 0;

      this.appliedCheckIn = details.checkIn || '';
      this.appliedCheckOut = details.checkOut || '';
      this.appliedAdults = details.adults || 1;
      this.appliedChildren = details.childrenUnder5Count ?? details.children ?? 0;
      this.appliedNights = details.nights || 0;
      this.isFilterApplied = true;

      if (details.selectedRooms && details.selectedRooms.length > 0) {
        if (this.rooms && this.rooms.length > 0) {
          const matched = this.rooms.filter((room) =>
            details.selectedRooms.some((r) => r.id === room.id)
          );
          this.selectedRooms = matched.length > 0 ? matched : [...details.selectedRooms];
        } else {
          this.selectedRooms = [...details.selectedRooms];
        }
      }
    }
  }

  // Image Gallery State
  selectedHotelImageIndex: number = 0;
  selectedRoomImageIndexes: Record<string, number> = {};

  get hotelAmenities(): string[] {
    return this.hotel?.amenities || [];
  }

  getRoomAmenities(room: Room): string[] {
    return room.amenities || [];
  }

  get hotelImageUrl(): string {
    if (this.hotel?.images && this.hotel.images.length > 0) {
      const idx =
        this.selectedHotelImageIndex < this.hotel.images.length
          ? this.selectedHotelImageIndex
          : 0;
      return this.hotel.images[idx];
    }
    return '';
  }

  selectHotelImage(index: number): void {
    this.selectedHotelImageIndex = index;
  }

  getRoomImageUrl(room: Room): string {
    if (room?.images && room.images.length > 0) {
      const idx = this.getRoomImageIndex(room);
      return room.images[idx < room.images.length ? idx : 0];
    }
    return '';
  }

  getRoomImageIndex(room: Room): number {
    return this.selectedRoomImageIndexes[room.id] || 0;
  }

  selectRoomImage(room: Room, index: number): void {
    this.selectedRoomImageIndexes[room.id] = index;
  }

  formatRoomType(type: RoomType): string {
    switch (type) {
      case RoomType.SUITE_1_BED:
      case RoomType.SUITE_1_BED_PLUS_ONE:
        return 'Suíte';
      case RoomType.SIMPLE_1_BED:
        return 'Quarto Solteiro';
      case RoomType.SIMPLE_2_BED:
        return 'Quarto Duplo';
      case RoomType.SIMPLE_3_BED:
        return 'Quarto Triplo';
      default:
        return 'Suíte';
    }
  }

  onBackClick(): void {
    this.back.emit();
  }

  applyRoomFilter(): void {
    this.filterErrorMessage = null;

    if (!this.filterCheckIn || !this.filterCheckOut) {
      this.filterErrorMessage = 'Por favor, informe ambas as datas de Check-in e Check-out para calcular o valor total.';
      return;
    }

    const inDate = new Date(this.filterCheckIn);
    const outDate = new Date(this.filterCheckOut);

    if (outDate <= inDate) {
      this.filterErrorMessage = 'A data de Check-out deve ser posterior à data de Check-in.';
      return;
    }

    const diffTime = Math.abs(outDate.getTime() - inDate.getTime());
    this.appliedNights = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    this.appliedCheckIn = this.filterCheckIn;
    this.appliedCheckOut = this.filterCheckOut;
    this.appliedAdults = Number(this.filterAdults) || 1;
    this.appliedChildren = Number(this.filterChildren) || 0;

    this.isFilterApplied = true;

    if (this.hotel?.id) {
      this.isLoadingRooms = true;
      this.roomService
        .getRoomsByHotelId(
          this.hotel.id,
          this.appliedCheckIn,
          this.appliedCheckOut,
        )
        .subscribe({
          next: (rooms: Room[]) => {
            this.rooms = rooms;
            this.selectedRooms = [];
            this.bookingStateService.clearBookingDetails();
            this.isLoadingRooms = false;
          },
          error: () => {
            this.isLoadingRooms = false;
          },
        });
    }
  }

  clearRoomFilter(): void {
    this.filterCheckIn = '';
    this.filterCheckOut = '';
    this.filterAdults = 1;
    this.filterChildren = 0;
    this.isFilterApplied = false;
    this.appliedNights = 0;
    this.selectedRooms = [];
    this.filterErrorMessage = null;
    this.bookingStateService.clearBookingDetails();

    if (this.hotel?.id) {
      this.isLoadingRooms = true;
      this.roomService.getRoomsByHotelId(this.hotel.id).subscribe({
        next: (rooms: Room[]) => {
          this.rooms = rooms;
          this.isLoadingRooms = false;
        },
        error: () => {
          this.isLoadingRooms = false;
        },
      });
    }
  }

  get displayedRooms(): Room[] {
    if (!this.isFilterApplied) {
      return this.rooms;
    }

    const suitable = this.rooms.filter(
      (room) =>
        room.adultCapacity >= this.appliedAdults &&
        room.childcapacity >= this.appliedChildren
    );

    return suitable.length > 0 ? suitable : this.rooms;
  }

  openNoticeModal(): void {
    this.showNoticeModal = true;
  }

  closeNoticeModal(): void {
    this.showNoticeModal = false;
  }

  focusFilterSection(): void {
    this.closeNoticeModal();
    const filterEl = document.getElementById('room-filter-section');
    if (filterEl) {
      filterEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  toggleSelectRoom(room: Room): void {
    if (!this.isFilterApplied) {
      this.openNoticeModal();
      return;
    }

    const index = this.selectedRooms.findIndex((r) => r.id === room.id);
    if (index > -1) {
      this.selectedRooms.splice(index, 1);
    } else {
      this.selectedRooms.push(room);
    }

    this.saveBookingState();
  }

  isRoomSelected(room: Room): boolean {
    return this.selectedRooms.some((r) => r.id === room.id);
  }

  calculateRoomBasePrice(room: Room): number {
    return room.pricePerNight * (this.appliedNights || 1);
  }

  calculateRoomTotalPrice(room: Room): number {
    const base = this.calculateRoomBasePrice(room);
    const result = this.discountCalculatorService.calculateDiscount(
      base,
      this.appliedAdults,
      this.appliedChildren,
      this.appliedCheckIn,
      this.appliedCheckOut,
      this.hotel,
    );
    return result.totalPrice;
  }

  calculateRoomDiscountResult(room: Room): DiscountResult {
    const base = this.calculateRoomBasePrice(room);
    return this.discountCalculatorService.calculateDiscount(
      base,
      this.appliedAdults,
      this.appliedChildren,
      this.appliedCheckIn,
      this.appliedCheckOut,
      this.hotel,
    );
  }

  get baseStayPrice(): number {
    return this.selectedRooms.reduce(
      (sum, room) => sum + this.calculateRoomBasePrice(room),
      0
    );
  }

  get discountResult(): DiscountResult {
    return this.discountCalculatorService.calculateDiscount(
      this.baseStayPrice,
      this.appliedAdults,
      this.appliedChildren,
      this.appliedCheckIn,
      this.appliedCheckOut,
      this.hotel,
    );
  }

  get totalStayPrice(): number {
    return this.discountResult.totalPrice;
  }

  private saveBookingState(): void {
    if (this.selectedRooms.length > 0) {
      const discountRes = this.discountResult;
      this.bookingStateService.setBookingDetails({
        hotel: this.hotel,
        selectedRooms: this.selectedRooms,
        checkIn: this.appliedCheckIn,
        checkOut: this.appliedCheckOut,
        adults: this.appliedAdults,
        childrenUnder5Count: this.appliedChildren,
        children: this.appliedChildren,
        nights: this.appliedNights,
        baseCost: discountRes.baseCost,
        discountAmount: discountRes.discountAmount,
        totalPrice: discountRes.totalPrice,
        appliedPromotion: discountRes.appliedPromotion,
      });
    } else {
      this.bookingStateService.clearBookingDetails();
    }
  }

  proceedToCheckout(): void {
    if (!this.isFilterApplied || this.selectedRooms.length === 0) {
      return;
    }

    this.saveBookingState();
    this.router.navigate(['/checkout']);
  }
}

