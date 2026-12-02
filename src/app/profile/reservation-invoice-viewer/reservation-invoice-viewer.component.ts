import {
  Component,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
  inject,
  DestroyRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ReservationInvoiceDto } from './models/ReservationInvoiceDto.model';
import { environment } from 'src/environments/environment.prod';
import { Store } from '@ngrx/store';
import { AppService } from 'src/app/app.service';


@Component({
  selector: 'app-reservation-invoice-viewer',


  templateUrl: './reservation-invoice-viewer.component.html',
  styleUrls: ['./reservation-invoice-viewer.component.css']
})
export class ReservationInvoiceViewerComponent implements OnInit, OnChanges {
  private readonly http = inject(HttpClient);
  private readonly route = inject(ActivatedRoute);
  private readonly translate = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);
  private storedata=inject(Store<any>)
  private appSetting=inject(AppService)
  // عدّل المسار حسب الـ API في الباك إند
  private readonly apiUrl = environment.ServerUrl;

  @Input() reservationId: number | string | null = null;

  invoice: ReservationInvoiceDto | null = null;
  isLoading = false;
  errorMessage = '';
  store: any;

  get isRtl(): boolean {
    const lang = (this.translate.currentLang || this.translate.defaultLang || 'ae').toLowerCase();
    return lang.startsWith('ae');
  }

  ngOnInit(): void {
    this.initStore();
    if (this.reservationId != null && this.reservationId !== '') {
      this.loadInvoice(this.reservationId);
      return;
    }

    this.route.paramMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        const routeId = params.get('reservationId') || params.get('id');
        if (routeId) {
          this.reservationId = routeId;
          this.loadInvoice(routeId);
        }
      });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['reservationId'] && !changes['reservationId'].firstChange) {
      const nextId = changes['reservationId'].currentValue;
      if (nextId != null && nextId !== '') {
        this.loadInvoice(nextId);
      } else {
        this.invoice = null;
      }
    }
  }
  get resolvedClinicLogo(): string | null|undefined {
    return environment.ImageServer+"/"+ this.invoice?.clinicLogo
  }

  loadInvoice(id: number | string): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.http
      .get<any>(`${this.apiUrl}/Reservation/GetInvoice/${id}`)
      .pipe(
        finalize(() => (this.isLoading = false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (data) => {
          this.invoice = data.data;
        },
        error: () => {
          this.invoice = null;
          this.errorMessage = this.translate.instant('INVOICE.LOAD_ERROR') || 'تعذر تحميل بيانات الفاتورة.';
        }
      });
  }

  printHtml(): void {
    window.print();
  }
    async initStore() {
        this.storedata
            .select((d) => d.index)
            .subscribe((d) => {
                this.store = d;
            });

            console.log(this.store.languageList);
            
    }
    changeLanguage(item: any) {
        this.translate.use(item);
        this.appSetting.toggleLanguage(item);
        if (this.store.locale?.toLowerCase() === 'ae') {
            this.storedata.dispatch({ type: 'toggleRTL', payload: 'rtl' });
        } else {
            this.storedata.dispatch({ type: 'toggleRTL', payload: 'ltr' });
        }
        window.location.reload();
    }
}