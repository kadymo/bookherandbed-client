import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Hotel } from '../../../../core/models/hotel.model';
import { CommonModule } from '@angular/common';
import { PromotionBadgeComponent } from '../promotion-badge/promotion-badge.component';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideMapPin, lucideArrowRight, lucideGlobe } from '@ng-icons/lucide';

@Component({
  selector: 'app-hotel-card',
  standalone: true,
  imports: [CommonModule, PromotionBadgeComponent, NgIcon],
  providers: [provideIcons({ lucideMapPin, lucideArrowRight, lucideGlobe })],
  templateUrl: './hotel-card.component.html',
  styleUrl: './hotel-card.component.css'
})
export class HotelCardComponent {
  @Input({ required: true }) hotel!: Hotel;
  @Output() hotelSelected = new EventEmitter<Hotel>();

  onSelect() {
    this.hotelSelected.emit(this.hotel);
  }

  onDetailsClick(event: Event) {
    event.stopPropagation();
    this.onSelect();
  }
}
