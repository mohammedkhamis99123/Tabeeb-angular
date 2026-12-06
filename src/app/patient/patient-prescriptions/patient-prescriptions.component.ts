import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { PatientPrescriptionsService } from './patient-prescriptions/services/patient-prescriptions.service';
import { GetCustomerPrescriptionsParams, PrescriptionDetailsDto } from './models/Patient-Prescriptions.model';
import { NgxCustomModalComponent } from 'ngx-custom-modal';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';


@Component({
  selector: 'app-patient-prescriptions',
  templateUrl: './patient-prescriptions.component.html',
  styleUrls:['./patient-prescriptions.component.css']
})
export class PatientPrescriptionsComponent implements OnInit {
  @ViewChild('datatable') datatable: any;
  @ViewChild('DetailsModal') detailsModal: any;
  Customers: any;
  isLoading!: boolean;
  pdfBlobUrl!: null;
  pdfData!: any
 
  showPdfViewer!: boolean;
  @ViewChild("invoiceModal") invoiceModal !:NgxCustomModalComponent;
  rows: PrescriptionDetailsDto[] = [];
  totalCount = 0;

  // Filters matching GetCustomerPrescriptions query
  fromDate: string | null = null; // yyyy-MM-dd
  toDate: string | null = null;   // yyyy-MM-dd

  // Pagination & Sorting state
  queryParams: GetCustomerPrescriptionsParams = {
    Page: 1,
    PageSize: 10,
    SortBy: 'Date',
    SortOrder: 'desc',
    SearchTerm:"",
    from: null,
    to: null
  };



  label = {
    paginationInfo: 'Showing {0} to {1} of {2} entries',
    NoDataContent: 'No prescriptions found'
  };

  selectedPrescription: PrescriptionDetailsDto | null = null;
  cols!: { field: string; title: any; sort: boolean; headerClass: string; }[];

  constructor(
    private prescriptionsService: PatientPrescriptionsService,
    public translate: TranslateService,
    private cdr:ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadPrescriptions();
  this.translate.stream([
      'ReservationId',
      'Date',
      'Diagnosis',
      'MedicinesCount',
      'Actions'
    ])
    
    .subscribe(t => {

      this.cols = [
        {
          field: 'id',
          title: '#',
          sort: true,
          headerClass: 'text-center'
        },
        {
          field: 'reservationId',
          title: t['ReservationId'],
          sort: true,
          headerClass: 'text-center'
        },
        {
          field: 'date',
          title: t['Date'],
          sort: true,
          headerClass: 'text-center'
        },
        {
          field: 'diagnosis',
          title: t['Diagnosis'],
          sort: true,
          headerClass: 'text-center'
        },
        {
          field: 'medicinesCount',
          title: t['MedicinesCount'],
          sort: true,
          headerClass: 'text-center'
        },
        {
          field: 'actions',
          title: t['Actions'],
          sort: false,
          headerClass: 'text-center'
        }
      ];

    });
  
  }

  get isArabic(): boolean {
    return this.translate.currentLang === 'ar' || this.translate.currentLang === 'ae';
  }

  loadPrescriptions(): void {
    this.isLoading = true;
    this.queryParams.from = this.fromDate || null;
    this.queryParams.to = this.toDate || null;

    this.prescriptionsService.getCustomerPrescriptions(this.queryParams).subscribe({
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

  onFilterChange(): void {
    this.queryParams.Page = 1;
    this.loadPrescriptions();
  }

  resetFilters(): void {
    this.fromDate = null;
    this.toDate = null;
    this.queryParams.Page = 1;
    this.queryParams.from = null;
    this.queryParams.to = null;
    this.loadPrescriptions();
  }

  onchange(event: any): void {
    this.queryParams.Page = event?.current_page ?? this.queryParams.Page;
    this.queryParams.PageSize = event?.pagesize ?? this.queryParams.PageSize;

    if (event?.sort_column) {
      this.queryParams.SortBy = this.mapSortColumn(event.sort_column);
      this.queryParams.SortOrder = event.sort_direction === 'desc' ? 'desc' : 'asc';
    }

    this.loadPrescriptions();
  }

  private mapSortColumn(col: string): string {
    const map: Record<string, string> = {
      id: 'Id',
      reservationId: 'ReservationId',
      date: 'Date',
      diagnosis: 'Diagnosis',
      medicinesCount: 'MedicinesCount'
    };
    return map[col] || 'Date';
  }

  openDetailsModal(prescription: PrescriptionDetailsDto): void {
    this.selectedPrescription = prescription;
    this.detailsModal?.open();
  }

   openInvoiceModal(id:number) {
    this.isLoading = true;
    this.pdfBlobUrl = null;

    if (this.invoiceModal) {
      this.invoiceModal.open();
    }


    this.prescriptionsService.GetPrescription(id).subscribe((result)=>{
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
    // فتح المودال بتاعكم
   
   
  }
onModalClose(): void {
  this.showPdfViewer = false;
  this.cdr.detectChanges();

  this.pdfData = null;
  this.isLoading = false;
}
}