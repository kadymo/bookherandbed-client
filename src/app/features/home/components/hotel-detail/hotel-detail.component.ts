import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Hotel } from '../../../../core/models/hotel.model';
import { Room, RoomType } from '../../../../core/models/room.model';
import { PromotionBadgeComponent } from '../promotion-badge/promotion-badge.component';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideMapPin,
  lucideTag,
  lucideStar,
  lucideUsers,
  lucideArrowLeft,
  lucideCheck
} from '@ng-icons/lucide';

@Component({
  selector: 'app-hotel-detail',
  standalone: true,
  imports: [CommonModule, PromotionBadgeComponent, NgIcon],
  providers: [
    provideIcons({
      lucideMapPin,
      lucideTag,
      lucideStar,
      lucideUsers,
      lucideArrowLeft,
      lucideCheck
    })
  ],
  templateUrl: './hotel-detail.component.html',
  styleUrl: './hotel-detail.component.css'
})
export class HotelDetailComponent {
  @Input({ required: true }) hotel!: Hotel;
  @Input() rooms: Room[] = [];
  @Output() back = new EventEmitter<void>();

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

  selectRoom(room: Room): void {
    alert(`Quarto "${room.name}" selecionado.`);
  }
}
