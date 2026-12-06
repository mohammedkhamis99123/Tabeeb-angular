import { Component, OnInit, ViewChild } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { GetCustomerReservationsParams, PatientReservationsService, ReservationDto, ReservationStatus } from './services/patient-reservations.service';


@Component({
  selector: 'app-patient-reservations',
  templateUrl: './patient-reservations.component.html'
})
export class PatientReservationsComponent implements OnInit {
  @ViewChild('datatable') datatable: any;
  @ViewChild('DetailsModal') detailsModal: any;

  ReservationStatus = ReservationStatus;

  rows: ReservationDto[] = [];
  totalCount = 0;
  isLoading = false;
  isCanceling = false;

  // Filters matching GetCustomerReservations
  searchTerm = '';
  selectedStatus: number | null = null;
  fromDate: string | null = null;
  toDate: string | null = null;

  private searchTimeout: any = null;

  queryParams: GetCustomerReservationsParams = {
    page: 1,
    pageSize: 10,
    sortBy: 'Date',
    sortOrder: 'desc',
    searchTerm: null,
    reservationStatus: null,
    from: null,
    to: null
  };

  cols = [
    { field: 'reservationId', title: '#', sort: true, headerClass: 'text-center' },
    { field: 'clinicName', title: 'Clinic', sort: true, headerClass: 'text-center' },
    { field: 'doctorName', title: 'Doctor', sort: true, headerClass: 'text-center' },
    { field: 'date', title: 'Date', sort: true, headerClass: 'text-center' },
    { field: 'amount', title: 'Amount', sort: true, headerClass: 'text-center' },
    { field: 'status', title: 'Status', sort: true, headerClass: 'text-center' },
    { field: 'actions', title: 'Actions', sort: false, headerClass: 'text-center' }
  ];

  label = {
    paginationInfo: 'Showing {0} to {1} of {2} entries',
    NoDataContent: 'No reservations found'
  };

  selectedReservation: ReservationDto | null = null;

  constructor(
    private reservationsService: PatientReservationsService,
    public translate: TranslateService
  ) {}

  ngOnInit(): void {
    this.loadReservations();
  }

  get isArabic(): boolean {
    return this.translate.currentLang === 'ar' || this.translate.currentLang === 'ae';
  }

  loadReservations(): void {
    this.isLoading = true;
    this.queryParams.searchTerm = this.searchTerm?.trim() ? this.searchTerm.trim() : null;
    this.queryParams.reservationStatus = this.selectedStatus ?? null;
    this.queryParams.from = this.fromDate || null;
    this.queryParams.to = this.toDate || null;

    this.reservationsService.getCustomerReservations(this.queryParams).subscribe({
      next: (res) => {
        this.rows = res.items || [];
        this.totalCount = res.totalCount || 0;
        this.isLoading = false;
      },
      error: () => {
        this.rows = [];
        this.totalCount = 0;
        this.isLoading = false;
      }
    });
  }

  onSearch(): void {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.queryParams.page = 1;
      this.loadReservations();
    }, 350);
  }

  onFilterChange(): void {
    this.queryParams.page = 1;
    this.loadReservations();
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.selectedStatus = null;
    this.fromDate = null;
    this.toDate = null;

    this.queryParams.page = 1;
    this.queryParams.searchTerm = null;
    this.queryParams.reservationStatus = null;
    this.queryParams.from = null;
    this.queryParams.to = null;

    this.loadReservations();
  }

  onchange(event: any): void {
    this.queryParams.page = event?.current_page ?? this.queryParams.page;
    this.queryParams.pageSize = event?.pagesize ?? this.queryParams.pageSize;

    if (event?.sort_column) {
      this.queryParams.sortBy = this.mapSortColumn(event.sort_column);
      this.queryParams.sortOrder = event.sort_direction === 'desc' ? 'desc' : 'asc';
    }

    this.loadReservations();
  }

  private mapSortColumn(col: string): string {
    const map: Record<string, string> = {
      reservationId: 'Id',
      clinicName: 'ClinicName',
      doctorName: 'DoctorName',
      date: 'Date',
      amount: 'Amount',
      status: 'Status'
    };
    return map[col] || 'Date';
  }

  openDetailsModal(reservation: ReservationDto): void {
    this.selectedReservation = reservation;
    this.detailsModal?.open();
  }

  cancelReservation(reservationId: number): void {
    if (this.isCanceling) return;
    this.isCanceling = true;

    this.reservationsService.cancelReservation(reservationId).subscribe({
      next: () => {
        this.isCanceling = false;
        this.loadReservations();
      },
      error: () => {
        this.isCanceling = false;
      }
    });
  }
}