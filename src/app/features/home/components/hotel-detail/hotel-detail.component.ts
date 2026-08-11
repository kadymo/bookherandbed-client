import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Hotel } from '../../../../core/models/hotel.model';
import { Room, RoomType } from '../../../../core/models/room.model';
import { MOCK_ROOMS } from '../../../../core/mocks/hotels.mock';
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
export class HotelDetailComponent implements OnInit {
  @Input({ required: true }) hotel!: Hotel;
  @Output() back = new EventEmitter<void>();

  rooms: Room[] = [];

  // Default hotel amenities matching wireframe
  hotelAmenities: string[] = [
    'Wi-Fi Gratuito',
    'Beira-Mar',
    'Bar',
    'Piscina ao ar livre',
    'Estacionamento Gratuito'
  ];

  // Default room amenities matching wireframe
  defaultRoomAmenities: string[] = [
    'Ar condicionado',
    'Frigobar',
    'Canais a cabo',
    'Varanda',
    'Piscina privativa'
  ];

  ngOnInit(): void {
    if (this.hotel) {
      this.rooms = MOCK_ROOMS.filter(r => r.hotelId === this.hotel.id);
      if (this.rooms.length === 0) {
        this.rooms = MOCK_ROOMS.slice(0, 2);
      }
    }
  }

  get hotelImageUrl(): string {
    if (this.hotel?.name?.includes('Palace') || this.hotel?.name?.includes('Resort')) {
      return 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=1200';
    }
    return 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&q=80&w=1200';
  }

  getRoomImageUrl(index: number): string {
    const images = [
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&q=80&w=600'
    ];
    return images[index % images.length];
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
    alert(`Quarto "${room.name}" selecionado com sucesso!`);
  }
}
