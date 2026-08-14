import { Component, OnInit, signal } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Hotel } from '../../core/models/hotel.model';
import { MOCK_HOTELS, MOCK_ROOMS } from '../../core/mocks/hotels.mock';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { HotelListComponent } from './components/hotel-list/hotel-list.component';
import { HotelDetailComponent } from './components/hotel-detail/hotel-detail.component';
import { HotelService } from '../../core/services/hotel.service';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideSearch,
  lucideSparkles,
  lucideCompass,
  lucideCalendar,
  lucideUsers,
  lucideUser,
  lucideX,
  lucideSlidersHorizontal,
  lucideDollarSign
} from '@ng-icons/lucide';
import { catchError, of } from 'rxjs';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, HotelListComponent, HotelDetailComponent, NgIcon],
  providers: [
    provideIcons({
      lucideSearch,
      lucideSparkles,
      lucideCompass,
      lucideCalendar,
      lucideUsers,
      lucideUser,
      lucideX,
      lucideSlidersHorizontal,
      lucideDollarSign
    })
  ],
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.css',
})
export class HomePageComponent implements OnInit {
  hotels: Hotel[] = [];
  filteredHotels: Hotel[] = [];
  selectedHotel: Hotel | undefined;
  hasActiveFilter = signal<boolean>(false);
  isLoading = signal<boolean>(true);
  error: string | null = null;

  filterForm!: FormGroup;

  constructor(
    public router: Router,
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private hotelService: HotelService
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadHotels();

    this.route.params.subscribe((params) => {
      const hotelId = params['id'];
      if (hotelId) {
        if (this.hotels.length > 0) {
          this.selectedHotel = this.hotels.find((h) => h.id === hotelId);
        } else {
          this.hotelService.getHotelById(hotelId).pipe(
            catchError(() => of(MOCK_HOTELS.find((h) => h.id === hotelId)))
          ).subscribe((h) => {
            this.selectedHotel = h;
          });
        }
      } else {
        this.selectedHotel = undefined;
      }
    });
  }

  initForm() {
    this.filterForm = this.fb.group({
      query: [''],
      checkIn: [''],
      checkOut: [''],
      adults: [''],
      children: [''],
      maxPrice: ['']
    });
  }

  loadHotels() {
    this.isLoading.set(true);
    this.hotelService.getHotels().pipe(
      catchError(() => {
        // Fallback to mock data if server endpoint is unavailable
        return of(MOCK_HOTELS);
      })
    ).subscribe((data) => {
      this.hotels = data && data.length > 0 ? data : MOCK_HOTELS;
      this.filteredHotels = [...this.hotels];
      this.isLoading.set(false);

      // Re-check route selection if route parameters were loaded first
      const hotelId = this.route.snapshot.params['id'];
      if (hotelId) {
        this.selectedHotel = this.hotels.find((h) => h.id === hotelId);
      }
    });
  }

  onSearch(): void {
    const { query, adults, children, maxPrice } = this.filterForm.value;

    const queryClean = (query || '').toLowerCase().trim();
    const minAdults = adults ? parseInt(adults, 10) : 0;
    const minChildren = children ? parseInt(children, 10) : 0;
    const priceCap = maxPrice ? parseFloat(maxPrice) : null;

    const isActive = !!(queryClean || minAdults || minChildren || priceCap || this.filterForm.value.checkIn || this.filterForm.value.checkOut);
    this.hasActiveFilter.set(isActive);

    this.filteredHotels = this.hotels.filter((hotel) => {
      // 1. Search Query filter (Only Hotel Name)
      if (queryClean) {
        const nameMatch = hotel.name.toLowerCase().includes(queryClean);
        if (!nameMatch) {
          return false;
        }
      }

      // 2. Hotel Rooms Capacity & Price matching
      const hotelRooms = MOCK_ROOMS.filter((r) => r.hotelId === hotel.id);
      if (hotelRooms.length > 0) {
        const matchesRoomRequirements = hotelRooms.some((room) => {
          const adultOk = room.adultCapacity >= minAdults;
          const childOk = room.childcapacity >= minChildren;
          const priceOk = priceCap === null || room.pricePerNight <= priceCap;
          return adultOk && childOk && priceOk;
        });

        if (!matchesRoomRequirements) {
          return false;
        }
      }

      return true;
    });
  }

  clearFilters(): void {
    this.filterForm.reset({
      query: '',
      checkIn: '',
      checkOut: '',
      adults: '',
      children: '',
      maxPrice: ''
    });
    this.hasActiveFilter.set(false);
    this.filteredHotels = [...this.hotels];
  }

  onHotelSelected(hotel: Hotel) {
    this.router.navigate(['/hotel', hotel.id]);
  }

  onBackToList(): void {
    this.router.navigate(['/']);
  }
}
