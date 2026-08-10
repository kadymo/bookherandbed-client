import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Hotel } from '../../../../core/models/hotel.model';
import { CommonModule } from '@angular/common';
import { HotelCardComponent } from '../hotel-card/hotel-card.component';

@Component({
  selector: 'app-hotel-list',
  standalone: true,
  imports: [CommonModule, HotelCardComponent],
  templateUrl: './hotel-list.component.html',
  styleUrl: './hotel-list.component.css'
})
export class HotelListComponent {
  @Input({ required: true }) hotels: Hotel[] = [];
  @Output() hotelSelected = new EventEmitter<Hotel>();

  onHotelSelected(hotel: Hotel) {
    this.hotelSelected.emit(hotel);
  }
}
