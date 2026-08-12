import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Hotel } from '../../core/models/hotel.model';
import { CommonModule } from '@angular/common';
import { HotelListComponent } from './components/hotel-list/hotel-list.component';
import { HotelService } from '../../core/services/hotel.service';
import { Observable, catchError, of, startWith, switchMap, map } from 'rxjs';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [CommonModule, HotelListComponent],
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.css',
})
export class HomePageComponent implements OnInit {
  hotels$: Observable<Hotel[] | null> = of(null);
  selectedHotel$: Observable<Hotel | null> = of(null);
  error: string | null = null;

  constructor(
    public router: Router,
    private route: ActivatedRoute,
    private hotelService: HotelService,
  ) {}

  ngOnInit(): void {
    this.loadHotels();
    this.selectedHotel$ = this.route.params.pipe(
      map((params) => params['id']),
      switchMap((hotelId) => {
        if (hotelId) {
          return this.hotelService.getHotelById(hotelId).pipe(
            catchError(() => {
              this.error = 'Erro ao carregar detalhes do hotel.';
              return of(null);
            }),
          );
        }
        return of(null);
      }),
    );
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
