import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Hotel } from '../../../../core/models/hotel.model';
import { CommonModule } from '@angular/common';
import { HotelCardComponent } from '../hotel-card/hotel-card.component';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLoader } from '@ng-icons/lucide';

@Component({
  selector: 'app-hotel-list',
  standalone: true,
  imports: [CommonModule, HotelCardComponent, NgIcon],
  providers: [
    provideIcons({
      lucideLoader,
    }),
  ],
  templateUrl: './hotel-list.component.html',
  styleUrl: './hotel-list.component.css'
})
export class HotelListComponent {
  @Input({ required: true }) hotels: Hotel[] = [];
  @Input() isLoading: boolean = false;
  @Output() hotelSelected = new EventEmitter<Hotel>();

  onHotelSelected(hotel: Hotel) {
    this.hotelSelected.emit(hotel);
  }
}
