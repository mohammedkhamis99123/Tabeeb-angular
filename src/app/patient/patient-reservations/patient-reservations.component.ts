import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import {  PatientReservationsService } from './services/patient-reservations.service';
import { ReservationStatus } from 'src/app/common/enums/ReservationStatus.enum';
import { GetCustomerReservationsParams, ReservationDto } from './models/Patient-Reservations.model';
import { NgxCustomModalComponent } from 'ngx-custom-modal';


@Component({
  selector: 'app-patient-reservations',
  templateUrl: './patient-reservations.component.html'
})
export class PatientReservationsComponent implements OnInit {
  @ViewChild('datatable') datatable: any;
  @ViewChild('DetailsModal') detailsModal: any;

  ReservationStatus = ReservationStatus;
   isLoading!: boolean;
    pdfBlobUrl!: null;
    pdfData!: any
   
    showPdfViewer!: boolean;
    @ViewChild("invoiceModal") invoiceModal !:NgxCustomModalComponent;
  rows: ReservationDto[] = [];
  totalCount = 0;
  isCanceling = false;

  // Filters matching GetCustomerReservations
  searchTerm = '';
  selectedStatus: number | null = null;
  fromDate: string | null = null;
  toDate: string | null = null;

  private searchTimeout: any = null;

  queryParams: GetCustomerReservationsParams = {
    Page: 1,
    PageSize: 10,
    SortBy: 'Date',
    SortOrder: 'desc',
    SearchTerm: null,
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
    public translate: TranslateService,
    private cdr:ChangeDetectorRef

  ) {}

  ngOnInit(): void {
    this.loadReservations();
  }

  get isArabic(): boolean {
    return this.translate.currentLang === 'ar' || this.translate.currentLang === 'ae';
  }

  loadReservations(): void {
    this.isLoading = true;
    this.queryParams.SearchTerm = this.searchTerm?.trim() ? this.searchTerm.trim() : null;
    this.queryParams.reservationStatus = this.selectedStatus ?? null;
    this.queryParams.from = this.fromDate || null;
    this.queryParams.to = this.toDate || null;

    this.reservationsService.getCustomerReservations(this.queryParams).subscribe({
      next: (res) => {
        this.rows = res.data.items || [];
        this.totalCount = res.data.totalCount || 0;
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
      this.queryParams.Page = 1;
      this.loadReservations();
    }, 350);
  }

  onFilterChange(): void {
    this.queryParams.Page = 1;
    this.loadReservations();
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.selectedStatus = null;
    this.fromDate = null;
    this.toDate = null;

    this.queryParams.Page = 1;
    this.queryParams.SearchTerm = null;
    this.queryParams.reservationStatus = null;
    this.queryParams.from = null;
    this.queryParams.to = null;

    this.loadReservations();
  }

  onchange(event: any): void {
    this.queryParams.Page = event?.current_page ?? this.queryParams.Page;
    this.queryParams.PageSize = event?.pagesize ?? this.queryParams.PageSize;

    if (event?.sort_column) {
      this.queryParams.SortBy = this.mapSortColumn(event.sort_column);
      this.queryParams.SortOrder = event.sort_direction === 'desc' ? 'desc' : 'asc';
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
  ShowInvoice(reservationId:number){
  this.isLoading = true;
    this.pdfBlobUrl = null;

    if (this.invoiceModal) {
      this.invoiceModal.open();
    }


    this.reservationsService.ShowReservationInvoice(reservationId).subscribe((result)=>{
      if(result.isSuccess){
 
   
        this.isLoading = false;
   

      const binary = atob(result.data);
      const bytes = new Uint8Array(binary.length);

      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }

      this.pdfData = bytes;
      this.isLoading = false;
      
      this.cdr.detectChanges();

      requestAnimationFrame(() => {
        this.showPdfViewer = true;
        //this.restorePageDirection()
        this.cdr.detectChanges();
        
      })
      }
    })
  }
}