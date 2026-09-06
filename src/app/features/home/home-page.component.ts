import { Component, OnInit, signal } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { FilterHotelParams, Hotel } from '../../core/models/hotel.model';
import { Room } from '../../core/models/room.model';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { HotelListComponent } from './components/hotel-list/hotel-list.component';
import { HotelDetailComponent } from './components/hotel-detail/hotel-detail.component';
import { HotelService } from '../../core/services/hotel.service';
import { RoomService } from '../../core/services/room.service';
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
import { catchError, debounceTime, of } from 'rxjs';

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
  selectedHotelRooms = signal<Room[]>([]);
  hasActiveFilter = signal<boolean>(false);
  isLoading = signal<boolean>(true);
  error: string | null = null;

  filterForm!: FormGroup;

  constructor(
    public router: Router,
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private hotelService: HotelService,
    private roomService: RoomService
  ) { }

  ngOnInit(): void {
    this.initForm();
    this.loadHotels();

    this.route.params.subscribe((params) => {
      const hotelId = params['id'];
      if (hotelId) {
        this.hotelService.getHotelById(hotelId).pipe(
          catchError((err) => {
            this.error = 'Erro ao carregar o hotel selecionado.';
            console.error(err);
            return of(undefined);
          })
        ).subscribe((h) => {
          this.selectedHotel = h;
        });

        const { checkIn, checkOut } = this.filterForm?.value || {};
        this.roomService.getRoomsByHotelId(hotelId, checkIn, checkOut).pipe(
          catchError((err) => {
            console.error('Erro ao carregar quartos do hotel:', err);
            return of([]);
          })
        ).subscribe((rooms) => {
          this.selectedHotelRooms.set(rooms);
        });
      } else {
        this.selectedHotel = undefined;
        this.selectedHotelRooms.set([]);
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

    this.filterForm.valueChanges
      .pipe(debounceTime(350))
      .subscribe(() => {
        this.onSearch();
      });
  }

  loadHotels(filters?: FilterHotelParams) {
    this.isLoading.set(true);
    this.hotelService.getHotels(filters).pipe(
      catchError((err) => {
        this.error = 'Erro ao carregar lista de hotéis da API.';
        console.error(err);
        return of([]);
      })
    ).subscribe((data) => {
      this.hotels = data || [];
      this.filteredHotels = [...this.hotels];
      this.isLoading.set(false);
    });
  }

  onSearch(): void {
    const { query, checkIn, checkOut, adults, children, maxPrice } = this.filterForm.value;
    const queryClean = (query || '').trim();

    const adultCount = adults ? parseInt(adults, 10) : 0;
    const childCount = children ? parseInt(children, 10) : 0;
    const totalGuests = adultCount + childCount;

    const isActive = !!(queryClean || adults || children || maxPrice || checkIn || checkOut);
    this.hasActiveFilter.set(isActive);

    const params: FilterHotelParams = {};

    if (queryClean) {
      params.name = queryClean;
    }
    if (checkIn && checkOut) {
      params.checkIn = checkIn;
      params.checkOut = checkOut;
    }
    if (totalGuests > 0) {
      params.guests = totalGuests;
    }
    if (adultCount > 0) {
      params.adults = adultCount;
    }
    if (childCount >= 0 && children !== null && children !== undefined && children !== '') {
      params.children = childCount;
    }
    if (maxPrice !== null && maxPrice !== undefined && maxPrice !== '') {
      const parsedMaxPrice = Number(maxPrice);
      if (!isNaN(parsedMaxPrice) && parsedMaxPrice > 0) {
        params.maxPrice = parsedMaxPrice;
      }
    }

    this.loadHotels(params);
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
    this.loadHotels();
  }

  onHotelSelected(hotel: Hotel) {
    this.router.navigate(['/hotel', hotel.id]);
  }

  onBackToList(): void {
    this.router.navigate(['/']);
  }
}
