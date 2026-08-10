import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Hotel } from '../../core/models/hotel.model';
import { MOCK_HOTELS } from '../../core/mocks/hotels.mock';
import { CommonModule } from '@angular/common';
import { HotelListComponent } from './components/hotel-list/hotel-list.component';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [CommonModule, HotelListComponent],
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.css'
})
export class HomePageComponent implements OnInit {
  hotels: Hotel[] = [];
  selectedHotel: Hotel | undefined;

  constructor(public router: Router, private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.loadHotels();
    this.route.params.subscribe(params => {
      const hotelId = params['id'];
      if (hotelId) {
        this.selectedHotel = this.hotels.find(h => h.id === hotelId);
      } else {
        this.selectedHotel = undefined;
      }
    });
  }

  loadHotels() {
    this.hotels = MOCK_HOTELS;
  }

  onHotelSelected(hotel: Hotel) {
    this.router.navigate(['/hotel', hotel.id]);
  }
}
