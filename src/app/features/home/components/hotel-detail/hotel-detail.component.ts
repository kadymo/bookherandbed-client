import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Hotel } from '../../../../core/models/hotel.model';
import { Room, RoomType } from '../../../../core/models/room.model';
import { BookingStateService } from '../../../../core/services/booking-state.service';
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
  lucideShoppingBag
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
      lucideShoppingBag
    })
  ],
  templateUrl: './hotel-detail.component.html',
  styleUrl: './hotel-detail.component.css'
})
export class HotelDetailComponent {
  @Input({ required: true }) hotel!: Hotel;
  @Input() rooms: Room[] = [];
  @Output() back = new EventEmitter<void>();

  private router = inject(Router);
  private bookingStateService = inject(BookingStateService);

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

  // Modal
  showNoticeModal: boolean = false;
  filterErrorMessage: string | null = null;

  get hotelAmenities(): string[] {
    return this.hotel?.amenities || [];
  }

  getRoomAmenities(room: Room): string[] {
    return room.amenities || [];
  }

  get hotelImageUrl(): string {
    return this.hotel?.images?.[0] || '';
  }

  getRoomImageUrl(room: Room): string {
    return room?.images?.[0] || '';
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
  }

  isRoomSelected(room: Room): boolean {
    return this.selectedRooms.some((r) => r.id === room.id);
  }

  calculateRoomTotalPrice(room: Room): number {
    return room.pricePerNight * (this.appliedNights || 1);
  }

  get totalStayPrice(): number {
    return this.selectedRooms.reduce(
      (sum, room) => sum + this.calculateRoomTotalPrice(room),
      0
    );
  }

  proceedToCheckout(): void {
    if (!this.isFilterApplied || this.selectedRooms.length === 0) {
      return;
    }

    this.bookingStateService.setBookingDetails({
      hotel: this.hotel,
      selectedRooms: this.selectedRooms,
      checkIn: this.appliedCheckIn,
      checkOut: this.appliedCheckOut,
      adults: this.appliedAdults,
      children: this.appliedChildren,
      nights: this.appliedNights,
      totalPrice: this.totalStayPrice
    });

    this.router.navigate(['/checkout']);
  }
}

