import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Hotel } from '../../core/models/hotel.model';
import { CommonModule } from '@angular/common';
import { HotelListComponent } from './components/hotel-list/hotel-list.component';
import { HotelService } from '../../core/services/hotel.service';
import { Observable, catchError, of, startWith } from 'rxjs';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [CommonModule, HotelListComponent],
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.css',
})
export class HomePageComponent implements OnInit {
  hotels$: Observable<Hotel[] | null> = of(null);
  error: string | null = null;
  selectedHotel: Hotel | undefined;

  constructor(
    public router: Router,
    private route: ActivatedRoute,
    private hotelService: HotelService,
  ) {}

  ngOnInit(): void {
    this.loadHotels();
    this.route.params.subscribe((params) => {
      const hotelId = params['id'];
      if (hotelId) {
        // NOTE: This part still needs to work with real data
        // For now, this is kept as is per existing functionality,
        // but it might need to call hotelService.getHotelById(hotelId)
        // when full details are needed.
        this.selectedHotel = undefined; // Placeholder
      } else {
        this.selectedHotel = undefined;
      }
    });
  }

  loadHotels() {
    this.hotels$ = this.hotelService.getHotels().pipe(
      catchError((err) => {
        this.error = 'Erro ao carregar hotéis.';
        console.error(err);
        return of([]);
      }),
      startWith(null),
    );
  }

  onHotelSelected(hotel: Hotel) {
    this.router.navigate(['/hotel', hotel.id]);
  }
}
