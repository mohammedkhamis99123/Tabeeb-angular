import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  inject,
  OnDestroy,
  OnInit,
  Output,
  viewChild,
  ViewChild
} from '@angular/core';
import {
  CalendarOptions,
  DatesSetArg,
  EventClickArg,
  EventContentArg,
  EventInput
} from '@fullcalendar/core';
import { FullCalendarComponent } from '@fullcalendar/angular';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { Subscription } from 'rxjs';
import { ReservationService } from './services/reservation.service';
import { TranslateService } from '@ngx-translate/core';
import { environment } from 'src/environments/environment.prod';
import { ReservationStatus } from 'src/app/common/enums/ReservationStatus.enum';
import { CustomersService } from '../customers/services/customers.service';
import { FormArray, FormBuilder, FormGroup, NgForm, Validators } from '@angular/forms';
import { ClinicProfileService } from 'src/app/profile/clinic-profile/services/clinic-profile.service';
import { Appointment, AvailableSlotPayload, CreatePatientVitalPayload, Doctor, NewBookingFormModel } from './models/BookingForm.model';
import Swal from 'sweetalert2';
import { NgxCustomModalComponent } from 'ngx-custom-modal';



@Component({
  selector: 'app-appointments',
  templateUrl: './reservations.component.html',
  styleUrls: ['./reservations.component.css']
})
export class ReservationsComponent implements OnInit, OnDestroy {
  @ViewChild('calendar') calendarComponent?: FullCalendarComponent;
  @Output() bookingCreated = new EventEmitter<NewBookingFormModel>();

isNewBookingModalOpen = false;
isSubmittingBooking = false;


isVitalsModalOpen = false;
isSubmittingVitals = false;
selectedVitalsAppointment: any = null;


newBookingModel: NewBookingFormModel = {
  doctorId: 0,
  date: '',
  startTime: '',
  customerId:null,
  patientName: '',
  patientPhone: '',
  serviceId: null,
  serviceName: '',
  price: 0,
  notes: ''
};
  @Output() newBookingClick = new EventEmitter<Doctor>();
  @Output() slotAvailableClick = new EventEmitter<AvailableSlotPayload>();

  private serv = inject(ReservationService);
  private translate = inject(TranslateService);
  private customerServ=inject(CustomersService)
  private langSub?: Subscription;
  private appointmentsSub?: Subscription;
  private fb = inject(FormBuilder);
  private ProfileServ=inject(ClinicProfileService)
  private cdr=inject(ChangeDetectorRef)
   noWorkingHoursToday = false;
genders = [
  { id: 1, arName: 'ذكر', enName: 'Male' },
  { id: 0, arName: 'أنثى', enName: 'Female' }
];
vitalsForm: FormGroup = this.fb.group({
  reservationId: [null, [Validators.required, Validators.min(1)]],
  temperature: [null, [Validators.required, Validators.min(30), Validators.max(45)]],
  systolicBP: [null, [Validators.required, Validators.min(50), Validators.max(260)]],
  diastolicBP: [null, [Validators.required, Validators.min(30), Validators.max(180)]],
  heartRate: [null, [Validators.required, Validators.min(25), Validators.max(240)]],
  oxygenSaturation: [null, [Validators.required, Validators.min(50), Validators.max(100)]],
  bloodSugar: [null, [Validators.required, Validators.min(20), Validators.max(900)]],
  weight: [null, [Validators.required, Validators.min(1), Validators.max(400)]],
  height: [null, [Validators.required, Validators.min(30), Validators.max(260)]],
  bmi: [{ value: null }],
  notes: ['', [Validators.maxLength(500)]]
});
bookingForm: FormGroup = this.fb.group({
  doctorId: [null, Validators.required],
  customerId: [null, Validators.required],
  date: ['', Validators.required],
  startTime: ['', Validators.required],
  patientName: ['', [Validators.required, Validators.minLength(2)]],
  patientPhone: ['', [Validators.required, Validators.pattern(/^[0-9+\-\s]{7,15}$/)]],
  patientAge: [null, [Validators.required, Validators.min(0), Validators.max(120)]],
  gender: [null, Validators.required],
  serviceId: [null],
  serviceName: [''],
  price: [0, [Validators.min(0)]],
  notes: ['', [Validators.maxLength(500)]]
});
  readonly fallbackAvatar = 'assets/images/default-user.png';

  doctors: Doctor[] = [];
  selectedDoctor!: Doctor;
  selectedAppointment: Appointment | null = null;
  isDetailsModalOpen = false;
  dateKey: string = this.formatDate(new Date());

  private lastFetchedKey = '';
  private isCalendarInitialized = false;

  calendarOptions: CalendarOptions = {
    plugins: [timeGridPlugin, interactionPlugin],
    initialView: 'timeGridDay',
    initialDate: new Date(),
    locale: 'ar',
    direction: 'rtl',
    headerToolbar: {
      left: 'prev,next today',
      center: 'title',
      right: ''
    },
    buttonText: {
      today: this.t('RESERVATIONS.CALENDAR.TODAY')
    },
    allDaySlot: false,
    nowIndicator: true,
    height: 'auto',
    expandRows: true,
    slotMinTime: '09:00:00',
    slotMaxTime: '15:00:00',
    slotDuration: '00:30:00',
    snapDuration: '00:30:00',
    slotLabelInterval: '00:30:00',
    eventDisplay: 'block',
    displayEventTime: false,
    eventOverlap: false,
    slotEventOverlap: false,
    events: [],
    eventContent: (arg) => this.renderEvent(arg),
    eventClick: (info) => this.handleEventClick(info),
    datesSet: (arg) => this.onCalendarDateChange(arg)
  };
  Customers: any;
  isLoading!: boolean;
  pdfBlobUrl!: null;
  pdfData!: any
 
  showPdfViewer!: boolean;
  @ViewChild("invoiceModal") invoiceModal !:NgxCustomModalComponent;

  ngOnInit(): void {
    this.syncCalendarLocale(false);
    this.loadDoctors();
    this.loadCustomers();

    this.langSub = this.translate.onLangChange.subscribe(() => {
      this.syncCalendarLocale(true);
      // إعادة جلب البيانات بنفس المفتاح المسموح فقط عند تغيير اللغة
      this.getAppointments(true);
      this.refreshDoctorsLabels();
    });
  }
  loadCustomers() {
   this.customerServ.Dropdown().subscribe(result=>{
    if(result.isSuccess){
      this.Customers=result.data
    }
   })
  }

  ngOnDestroy(): void {
    this.langSub?.unsubscribe();
    this.appointmentsSub?.unsubscribe();
  }

  onCalendarDateChange(arg: { start: Date; end: Date; view: { currentStart: Date } }): void {
    const newDateKey = this.formatDate(arg.view.currentStart);

    // تجاهل أول استدعاء تلقائي للـ datesSet قبل اختيار الطبيب لتفادي طلب مزدوج
    if (!this.isCalendarInitialized) {
      this.isCalendarInitialized = true;
      this.dateKey = newDateKey;
      this.selectedDate = newDateKey;
      return;
    }

    if (newDateKey === this.dateKey) {
      return;
    }

    this.dateKey = newDateKey;
    this.getAppointments();
  }

  getAppointments(forceRefresh = false): void {
    if (!this.selectedDoctor?.id || !this.dateKey) {
      this.calendarOptions = {
        ...this.calendarOptions,
        events: []
      };
      return;
    }

    const requestKey = `${this.selectedDoctor.id}_${this.dateKey}`;
    if (!forceRefresh && requestKey === this.lastFetchedKey) {
      return;
    }

    this.lastFetchedKey = requestKey;
    this.appointmentsSub?.unsubscribe();


    const payload = {
      doctorId: this.selectedDoctor.id,
      date: this.dateKey
    };

    this.appointmentsSub = this.serv.GetReservationsTable(payload).subscribe({

      next: (result: any) => {
        const doctor = this.selectedDoctor;
      

        if (!result?.isSuccess || !doctor) {
  
          this.refreshCalendarView(
            this.dateKey,
            this.calendarOptions.slotMinTime?.toString() ?? '08:00:00',
            this.calendarOptions.slotMaxTime?.toString() ?? '20:00:00',
            this.calendarOptions.slotDuration?.toString() ?? '00:30:00',
            []
          );
          return;
        }
            this.selectedDoctor.reservationsCount=result.data.reservationInfo
              .filter((a:any)=>a.doctorId==this.selectedDoctor.id).length

        const responseData = result.data.reservationInfo;
        

        const startTime: string | null =
          result.data?.schedule.scheduleStartTime ;

        const endTime: string | null =
          result.data?.schedule.scheduleEndTime 
         

        const sessionDuration: number =

          this.selectedDoctor.sessionDuration ||
          30;

        if (!startTime || !endTime) {

          this.noWorkingHoursToday = true;

          this.refreshCalendarView(
            this.dateKey,
            this.calendarOptions.slotMinTime?.toString() ?? '08:00:00',
            this.calendarOptions.slotMaxTime?.toString() ?? '20:00:00',
            this.formatDuration(sessionDuration),
            []
          );
          return
          
        }
this.noWorkingHoursToday = false;
        const bookedList: any[] = Array.isArray(responseData)
          ? responseData
          : Array.isArray(responseData)
            ? responseData
            : Array.isArray(responseData?.bookedSlots)
              ? responseData.bookedSlots
              : [];

        doctor.bookedSlots = bookedList;
   
        const slots = this.generateTimeSlots(startTime??'08:00:00', endTime??'20:00:00', sessionDuration);
        const currentDate = this.dateKey;
        const durationFormatted = this.formatDuration(sessionDuration);

        const slotsResults: EventInput[] = slots.map((slot, index) => {
          const appointment = bookedList.find(
            (x: any) => (x.startTime ?? '').slice(0, 5) === slot
          );
          const startDate = `${currentDate}T${slot}:00`;
          const endDate = this.addMinutes(startDate, sessionDuration);

          if (appointment) {
            return {
              id: `appointment-${appointment.reservationId}`,
              title: appointment.patientName,
              medicalFile:appointment.medicalFile ?? (this.translate.instant("noMedicalFile")),
              start: startDate,
              end: endDate,
              classNames: [`event-${appointment.status}`],
              extendedProps: {
                type: 'appointment',
                appointment
              }
            };
          }

          return {
            id: `available-${doctor.id}-${currentDate}-${index}`,
            title: this.t('RESERVATIONS.CALENDAR.AVAILABLE'),
            start: startDate,
            end: endDate,
            classNames: ['event-available'],
            extendedProps: {
              type: 'available',
              startTime: slot,
              date: currentDate
            }
          };
        });

        debugger;
        this.refreshCalendarView(
          currentDate,
          this.normalizeFcTime(startTime??'08:00:00'),
          this.normalizeFcTime(endTime??'20:00:00'),
          durationFormatted,
          slotsResults
        );
      },
      error: () => {
        this.lastFetchedKey = '';
        this.refreshCalendarView(
          this.dateKey,
          this.calendarOptions.slotMinTime?.toString() ?? '08:00:00',
          this.calendarOptions.slotMaxTime?.toString() ?? '20:00:00',
          this.calendarOptions.slotDuration?.toString() ?? '00:30:00',
          []
        );
      }
    });
  }

  private refreshCalendarView(
    dateKey: string,
    slotMinTime: string,
    slotMaxTime: string,
    durationFormatted: string,
    events: EventInput[]
  ): void {
    this.calendarOptions = {
      ...this.calendarOptions,
      initialDate: dateKey,
      slotMinTime,
      slotMaxTime,
      slotDuration: durationFormatted,
      snapDuration: durationFormatted,
      slotLabelInterval: durationFormatted,
      events
    };
    this.selectedDoctor.startTime=slotMinTime;
    this.selectedDoctor.endTime=slotMaxTime
    const api = this.calendarComponent?.getApi();
    if (api) {
      api.batchRendering(() => {
        api.setOption('slotMinTime', slotMinTime);
        api.setOption('slotMaxTime', slotMaxTime);
        api.setOption('slotDuration', durationFormatted);
        api.setOption('snapDuration', durationFormatted);
        api.setOption('slotLabelInterval', durationFormatted);
        api.removeAllEvents();
        events.forEach((event) => api.addEvent(event));
      });
    }
  }

  private normalizeFcTime(time: string): string {
    const parts = time.split(':');
    const hh = String(parts[0] ?? '00').padStart(2, '0');
    const mm = String(parts[1] ?? '00').padStart(2, '0');
    const ss = String(parts[2] ?? '00').padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  }

  private t(key: string): string {
    return this.translate.instant(key);
  }

  private isArabicLang(): boolean {
    const lang = (this.translate.currentLang || this.translate.defaultLang || 'ar').toLowerCase();
    return lang === 'ar' || lang === 'ae';
  }

  private syncCalendarLocale(updateApi = true): void {
    const isRtl = this.isArabicLang();
    const locale = isRtl ? 'ar' : 'en';
    const direction = isRtl ? 'rtl' : 'ltr';
    const todayText = this.t('RESERVATIONS.CALENDAR.TODAY');

    this.calendarOptions = {
      ...this.calendarOptions,
      locale,
      direction,
      buttonText: {
        today: todayText
      }
    };

    if (updateApi) {
      const api = this.calendarComponent?.getApi();
      api?.setOption('locale', locale);
      api?.setOption('direction', direction);
      api?.setOption('buttonText', { today: todayText });
    }
  }

  private rawDoctorsData: any[] = [];

  loadDoctors(): void {
    const previousDoctorId = this.selectedDoctor?.id;

    this.serv.getDoctors().subscribe((result: any) => {
      if (result?.isSuccess && Array.isArray(result.data)) {
        this.rawDoctorsData = result.data;
        this.mapDoctorsList();

        if (this.doctors.length > 0) {
          const targetDoctor =
            this.doctors.find((d) => d.id === previousDoctorId) ?? this.doctors[0];
          this.applyDoctorSchedule(targetDoctor);
        }
      }
    });
  }

  private refreshDoctorsLabels(): void {
    if (!this.rawDoctorsData.length) {
      return;
    }
    this.mapDoctorsList();
    if (this.selectedDoctor) {
      const updated = this.doctors.find((d) => d.id === this.selectedDoctor.id);
      if (updated) {
        this.selectedDoctor = {
          ...updated,
          bookedSlots: this.selectedDoctor.bookedSlots
        };
      }
    }
  }

  private mapDoctorsList(): void {
    const isAr = this.isArabicLang();
    this.doctors = this.rawDoctorsData.map((element: any) => ({
      id: element.doctorId,
      name: isAr ? element.arName : element.enName,
      specialization: isAr ? element.specializationArName : element.specializationEnName,
      image: element.imagePath
        ? `${environment.ImageServer}/${element.imagePath}`
        : this.fallbackAvatar,
      startTime: element.startTime,
      endTime: element.endTime,
      bookedSlots: element.bookedSlots ?? [],
      sessionDuration: element.sessionDuration ?? 30,
      reservationsCount: element.reservationsCount ?? 0
    }));
  }

  selectDoctor(doctor: Doctor): void {
    if (this.selectedDoctor?.id === doctor.id) {
      return;
    }
    this.closeBookingDetails();
    this.applyDoctorSchedule(doctor);
  }

  onNewBookingClick(): void {
    this.newBookingClick.emit(this.selectedDoctor);
  }

  private applyDoctorSchedule(doctor: Doctor): void {
    this.selectedDoctor = doctor;
    const duration = this.formatDuration(doctor.sessionDuration || 30);

    
    this.calendarOptions = {
      ...this.calendarOptions,
      slotMinTime: doctor.startTime ? this.normalizeFcTime(doctor.startTime) : '08:00:00',
      slotMaxTime: doctor.endTime ? this.normalizeFcTime(doctor.endTime) : '20:00:00',
      slotDuration: duration,
      snapDuration: duration,
      slotLabelInterval: duration,
      events: []
    };

    this.getAppointments(true);
  }

  generateTimeSlots(startTime: string, endTime: string, duration: number): string[] {
    const slots: string[] = [];
    const start = this.convertTimeToMinutes(startTime);
    const end = this.convertTimeToMinutes(endTime);

    for (let current = start; current + duration <= end; current += duration) {
      const hours = Math.floor(current / 60);
      const minutes = current % 60;
      slots.push(
        `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
      );
    }

    return slots;
  }

  renderEvent(info: EventContentArg): { domNodes: HTMLElement[] } {
    const props = info.event.extendedProps;
    const card = document.createElement('div');
    card.className = 'appointment-card';

    if (props['type'] === 'available') {
      const badge = document.createElement('div');
      badge.className = 'available-badge';
      badge.textContent = `● ${this.t('RESERVATIONS.CALENDAR.AVAILABLE_FOR_BOOKING')}`;

      const time = document.createElement('div');
      time.className = 'available-time';
      time.textContent = info.event.start ? this.formatTime(info.event.start) : '';

      card.appendChild(badge);
      card.appendChild(time);
      return { domNodes: [card] };
    }

    const appointment = props['appointment'] as Appointment | undefined;
    if (!appointment) {
      return { domNodes: [card] };
    }

    const topRow = document.createElement('div');
    topRow.className = 'patient-card-top';

    const avatar = document.createElement('img');
    avatar.className = 'patient-avatar';
    avatar.src = appointment.patientImage || this.fallbackAvatar;
    avatar.alt = appointment.customerName;

    const infoCol = document.createElement('div');
    infoCol.className = 'patient-card-meta';

    const name = document.createElement('div');
    name.className = 'patient-name';
    name.textContent = appointment.customerName;


const vital = document.createElement('div');
vital.className = 'patient-vital';

const btnText = this.translate.instant('RESERVATIONS.VITALS.ADD_BTN');

if(!appointment.patientVitalId){
  const btnText = this.translate.instant('RESERVATIONS.VITALS.ADD_BTN');
vital.innerHTML = `
  <button type="button" class="btn-vitals">
    <i class="fa-solid fa-heart-pulse"></i>
    <span>${btnText}</span>
  </button>
`;
}else{
  const btnText = this.translate.instant('RESERVATIONS.VITALS.VIEW_BTN');
  vital.innerHTML = `
  <button type="button" class="btn-vitals">
    <i class="fa-solid fa-heart-pulse"></i>
    <span>${btnText}</span>
  </button>`
}

if(appointment.prescriptionId){

  const prescriptionBtn = document.createElement('button');
prescriptionBtn.type = 'button';
prescriptionBtn.className = 'btn-prescription';
prescriptionBtn.innerHTML = `<i class="fa-solid fa-prescription"></i> <span>${this.translate.instant('RESERVATIONS.PRESCRIPTION.VIEW_BTN')}</span>`;
prescriptionBtn.addEventListener('click', (e: MouseEvent) => {
  e.stopPropagation();
  e.preventDefault();
  this.openPrescriptionModal(appointment);
});

vital.appendChild(prescriptionBtn);
}else{
const prescriptionBtn = document.createElement('button');
prescriptionBtn.type = 'button';
prescriptionBtn.className = 'btn-prescription';
prescriptionBtn.innerHTML = `<i class="fa-solid fa-prescription"></i> <span>${this.translate.instant('RESERVATIONS.PRESCRIPTION.ADD_BTN')}</span>`;
prescriptionBtn.addEventListener('click', (e: MouseEvent) => {
  e.stopPropagation();
  e.preventDefault();
  this.openPrescriptionModal(appointment);
});

vital.appendChild(prescriptionBtn);
}



const btn = vital.querySelector('.btn-vitals') as HTMLButtonElement | null;
if (btn) {
  btn.addEventListener('click', (e: MouseEvent) => {
    // منع تشغيل eventClick الخاص بالكالندر نفسه حتى يفتح مودال المؤشرات فقط
    e.stopPropagation();
    e.preventDefault();
    this.openVitalsModal(appointment);
  });
}

// ثم أضف vital إلى عنصر الكارت أو الحاوية الرئيسية:

    

    
    const medicalFile = document.createElement('div');
    medicalFile.className = 'patient-name';
    medicalFile.textContent = appointment.medicalFile?.toString() ??this.translate.instant("noMedicalFile");

    const service = document.createElement('div');
    service.className = 'appointment-service';
    service.textContent = appointment.serviceName;

    infoCol.appendChild(name);
    infoCol.appendChild(service);
      infoCol.appendChild(medicalFile);
    topRow.appendChild(avatar);
    topRow.appendChild(infoCol);

    const footerRow = document.createElement('div');
    footerRow.className = 'appointment-card-footer';

    const time = document.createElement('span');
    time.className = 'appointment-time';
    time.textContent = appointment.startTime;

    const status = document.createElement('span');
    status.className = 'appointment-status-badge';
    status.textContent = this.getStatusName(appointment.status);

    
if(appointment.status==ReservationStatus.Confirmed){
  card.classList.add("Status-Confirmed")
}else if(appointment.status==ReservationStatus.Completed){
    card.classList.add("Status-completed")
} 
else if(appointment.status==ReservationStatus.Expired){
    card.classList.add("Status-Expired")
} 
else if(appointment.status==ReservationStatus.canceled){
    card.classList.add("Status-Cancelled")
} 



   

    footerRow.appendChild(time);
    footerRow.appendChild(status);

    card.appendChild(topRow);
    card.appendChild(footerRow);
    card.appendChild(vital)


    return { domNodes: [card] };
  }

handleEventClick(info: EventClickArg): void {
  const props = info.event.extendedProps;
debugger
  if (props['type'] === 'available') {
    const slotDate = (props['date'] as string) || this.dateKey;
    const startTime = (props['startTime'] as string) || '';

    this.slotAvailableClick.emit({
      doctor: this.selectedDoctor,
      date: slotDate,
      startTime
    });

    this.openNewBookingForSlot(slotDate, startTime);
    return;
  }

  this.selectedAppointment = (props['appointment'] as Appointment) || null;
  this.isDetailsModalOpen = Boolean(this.selectedAppointment);
}




openNewBookingForSlot(date: string, startTime: string): void {
  if (!this.selectedDoctor) {
    return;
  }

  this.bookingForm.reset({
    doctorId: this.selectedDoctor.id,
    customerId: null,
    date,
    startTime,
    patientName: '',
    patientPhone: '',
    serviceId: null,
    serviceName: '',
    price: 0,
    notes: ''
  });

  this.isNewBookingModalOpen = true;
}

closeNewBookingModal(): void {
  this.isNewBookingModalOpen = false;
  this.isSubmittingBooking = false;
  this.bookingForm.reset();
}

submitSlotBooking(): void {
  if (this.bookingForm.invalid) {
    this.bookingForm.markAllAsTouched();
    return;
  }

  this.isSubmittingBooking = true;
  const raw = this.bookingForm.getRawValue();

  const bookingPayload: NewBookingFormModel = {
    ...raw,
    patientName: (raw.patientName || '').trim(),
    patientPhone: (raw.patientPhone || '').trim()
  };

  this.bookingCreated.emit(bookingPayload);
   
  var reservation={

    date:this.dateKey,
    StartAt:this.bookingForm.get("startTime")?.value,
    customerId:this.bookingForm.get("customerId")?.value,
    clinicId:parseInt(sessionStorage.getItem("SelectedClinic")!),
    customerName:this.bookingForm.get("patientName")?.value,
    customerPhone:this.bookingForm.get("patientPhone")?.value,
    doctorId:this.selectedDoctor.id,
    customerAge:this.bookingForm.get("patientAge")?.value,
    customerGender:this.bookingForm.get("gender")?.value,
    notes:this.bookingForm.get("notes")?.value,
    source:2




  }
  this.ProfileServ.CreateReservation(reservation).subscribe((result)=>{
    if(result.isSuccess){
      //location.reload();
           this.onDatePickerChange(this.selectedDate)
    }
  })

}

// دالة مساعدة للتحقق من ظهور الخطأ لأي حقل
hasFieldError(controlName: string, errorName?: string): boolean {
  const control = this.bookingForm.get(controlName);
  if (!control || !(control.dirty || control.touched)) {
    return false;
  }
  return errorName ? control.hasError(errorName) : control.invalid;
}
  closeBookingDetails(): void {
    this.isDetailsModalOpen = false;
    this.selectedAppointment = null;
  }

  getStatusName(status: ReservationStatus | undefined): string {
    if (!status) {
      return '';
    }

    const statusKeys: Record<string, string> = {
      '1': 'RESERVATIONS.STATUS.CONFIRMED',
      '2': 'RESERVATIONS.STATUS.CANCELLED',
      '3': 'RESERVATIONS.STATUS.COMPLETED',
      '4': 'RESERVATIONS.STATUS.FINISHED',
      '5': 'RESERVATIONS.STATUS.PAYMENT_FAILED',
      '6': 'RESERVATIONS.STATUS.PENDING_PAYMENT'
    };

    const key = statusKeys[String(status)];
    return key ? this.t(key) : '';
  }
  

  getStatusClass(status: ReservationStatus | undefined): string {
    return `status-${status}`;
  }

  private convertTimeToMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }

  private formatDuration(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${String(hours).padStart(2, '0')}:${String(remainingMinutes).padStart(2, '0')}:00`;
  }

  private addMinutes(dateTime: string, minutes: number): string {
    const date = new Date(dateTime);
    date.setMinutes(date.getMinutes() + minutes);
    return (
      `${this.formatDate(date)}T` +
      `${String(date.getHours()).padStart(2, '0')}:` +
      `${String(date.getMinutes()).padStart(2, '0')}:00`
    );
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private formatTime(date: Date): string {
    return (
      `${String(date.getHours()).padStart(2, '0')}:` +
      `${String(date.getMinutes()).padStart(2, '0')}`
    );
  }

  get totalCount(): number {
    return this.selectedDoctor?.bookedSlots?.length ?? 0;
  }

  get confirmedCount(): number {
    return (
      this.selectedDoctor?.bookedSlots?.filter(
        (x) => String(x.status) === '1'
      ).length ?? 0
    );
  }

  get pendingCount(): number {
    return (
      this.selectedDoctor?.bookedSlots?.filter(
        (x) => String(x.status) === '6'
      ).length ?? 0
    );
  }

  get completedCount(): number {
    return (
      this.selectedDoctor?.bookedSlots?.filter(
        (x) => String(x.status) === '3' || String(x.status) === '4'
      ).length ?? 0
    );
  }

  get isRtl(): boolean {
    const lang = this.translate.currentLang
    return lang === 'ar' || lang === 'ae';
  }

selectedDate: string = new Date().toISOString().slice(0, 10); // YYYY-MM-DD


// لو كان عندك datesSet، زامن selectedDate معه بدون عمل لوب
onDatesSet(arg: DatesSetArg): void {
  const formatted = this.formatDateKey(arg.start);
  if (formatted && formatted !== this.dateKey) {
    this.dateKey = formatted;
    this.selectedDate = formatted;
    this.getAppointments(true);
  }
}

private formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
onDatePickerChange(newDateStr: string): void {
  if (!newDateStr || newDateStr === this.dateKey) {
    return;
  }

  this.selectedDate = newDateStr;
  this.dateKey = newDateStr;

  const calendarApi = this.calendarComponent?.getApi();
  if (calendarApi) {
    calendarApi.gotoDate(newDateStr);
  }

  this.getAppointments();
}

// استدعِ setupBmiAutoCalculation() مرة واحدة في ngOnInit أو constructor
setupBmiAutoCalculation(): void {
  const weightCtrl = this.vitalsForm.get('weight');
  const heightCtrl = this.vitalsForm.get('height');
  const bmiCtrl = this.vitalsForm.get('bmi');

  const recalc = () => {
    const weight = Number(weightCtrl?.value);
    const heightCm = Number(heightCtrl?.value);

    if (weight > 0 && heightCm > 0) {
      const heightMeters = heightCm / 100;
      const bmiValue = Number((weight / (heightMeters * heightMeters)).toFixed(2));
      bmiCtrl?.setValue(bmiValue, { emitEvent: false });
    } else {
      bmiCtrl?.setValue(null, { emitEvent: false });
    }
  };

  weightCtrl?.valueChanges.subscribe(recalc);
  heightCtrl?.valueChanges.subscribe(recalc);
}

openVitalsModal(appointment: any): void {
  const reservationId = appointment?.reservationId ?? appointment?.id ?? null;
  if (!reservationId) {
    return;
  }
  this.selectedVitalsAppointment = appointment;

  if(appointment.patientVitalId){
    this.serv.GetVital(appointment.patientVitalId).subscribe((result:any)=>{
      if(result.isSuccess){
        this.vitalsForm.reset({
    reservationId:appointment.reservationId,
    temperature: result.data.temperature,
    systolicBP: result.data.systolicBP,
    diastolicBP: result.data.diastolicBP,
    heartRate: result.data.heartRate,
    oxygenSaturation: result.data.oxygenSaturation,
    bloodSugar: result.data.bloodSugar,
    weight: result.data.weight,
    height: result.data.height,
    bmi: result.data.bmi,
    notes: result.data.notes
  });
      }
    })
  }else{
  this.vitalsForm.reset({
    reservationId:appointment.reservationId,
    temperature: null,
    systolicBP: null,
    diastolicBP: null,
    heartRate: null,
    oxygenSaturation: null,
    bloodSugar: null,
    weight: null,
    height: null,
    bmi: null,
    notes: ''
  });
  }




  this.isVitalsModalOpen = true;
}

closeVitalsModal(): void {
  this.isVitalsModalOpen = false;
  this.isSubmittingVitals = false;
  this.selectedVitalsAppointment = null;
}

hasVitalsError(controlName: string, errorName?: string): boolean {
  const control = this.vitalsForm.get(controlName);
  if (!control || !(control.dirty || control.touched)) {
    return false;
  }
  return errorName ? control.hasError(errorName) : control.invalid;
}

submitVitals(): void {
  if (this.vitalsForm.invalid) {
    this.vitalsForm.markAllAsTouched();
    return;
  }

  this.isSubmittingVitals = true;
  const raw = this.vitalsForm.getRawValue();

  const payload: CreatePatientVitalPayload = {
    reservationId: Number(raw.reservationId),
    temperature: raw.temperature !== null ? Number(raw.temperature) : null,
    systolicBP: raw.systolicBP !== null ? Number(raw.systolicBP) : null,
    diastolicBP: raw.diastolicBP !== null ? Number(raw.diastolicBP) : null,
    heartRate: raw.heartRate !== null ? Number(raw.heartRate) : null,
    oxygenSaturation: raw.oxygenSaturation !== null ? Number(raw.oxygenSaturation) : null,
    bloodSugar: raw.bloodSugar !== null ? Number(raw.bloodSugar) : null,
    weight: raw.weight !== null ? Number(raw.weight) : null,
    height: raw.height !== null ? Number(raw.height) : null,
    bmi: raw.bmi !== null ? Number(raw.bmi) : null,
    notes: (raw.notes ?? '').trim() || null
  };

   this.serv.CreateVital(payload).subscribe({
     next: () => {
       this.isSubmittingVitals = false;
       this.closeVitalsModal();
       this.onDatePickerChange(this.selectedDate)
       Swal.fire({ icon: 'success', title: 'تم حفظ المؤشرات الحيوية بنجاح' });
     },
     error: () => {
       this.isSubmittingVitals = false;
     }
   });
}
isPrescriptionModalOpen = false;
isSubmittingPrescription = false;
selectedPrescriptionAppointment: any = null;

prescriptionForm: FormGroup = this.fb.group({
  reservationId: [null, [Validators.required, Validators.min(1)]],
  diagnosis: ['', [Validators.required, Validators.minLength(2)]],
  notes: ['', [Validators.maxLength(500)]],
  medicines: this.fb.array([this.createMedicineGroup()])
});

get medicinesFormArray(): FormArray {
  return this.prescriptionForm.get('medicines') as FormArray;
}

private createMedicineGroup(): FormGroup {
  return this.fb.group({
    name: [
      '',
      [
        Validators.required,
        Validators.pattern(/\S+/),
        Validators.minLength(2),
        Validators.maxLength(150)
      ]
    ],
    dose: [
      '',
      [
        Validators.required,
        Validators.pattern(/\S+/),
        Validators.maxLength(100)
      ]
    ],
    notes: ['', Validators.maxLength(300)]
  });
}

addMedicineRow(): void {
  this.medicinesFormArray.push(this.createMedicineGroup());
}

removeMedicineRow(index: number): void {
  if (this.medicinesFormArray.length > 1) {
    this.medicinesFormArray.removeAt(index);
  }
}

openPrescriptionModal(appointment: any): void {
  const reservationId = appointment?.reservationId ?? appointment?.id ?? null;
  if (!reservationId) {
    return;
  }

  this.selectedPrescriptionAppointment = appointment;

  if (appointment.prescriptionId) {
    this.serv.GetPrescription(appointment.prescriptionId).subscribe({
      next: (result: any) => {
        if (result?.isSuccess && result.data) {
          const data = result.data;

          this.medicinesFormArray.clear();
          this.prescriptionForm.reset()
          const meds: any[] = Array.isArray(data.medicines) ? data.medicines : [];
           console.log(meds);
           
          if (meds.length > 0) {
            debugger
            meds.forEach((m: any) => {
              const group = this.createMedicineGroup();
              group.patchValue({
                name: m.name ?? '',
                dose: m.dose ?? '',
                notes: m.notes ?? ''
              });
              this.medicinesFormArray.push(group);
            });
          } else {
            this.medicinesFormArray.push(this.createMedicineGroup());
          }

          this.prescriptionForm.patchValue({
            reservationId: data.reservationId ?? reservationId,
            diagnosis: data.diagnosis ?? '',
            notes: data.notes ?? ''
          });

          this.isPrescriptionModalOpen = true;
        }
      }
    });
  } else {
    this.medicinesFormArray.clear();
    this.medicinesFormArray.push(this.createMedicineGroup());

    this.prescriptionForm.reset({
      reservationId,
      diagnosis: '',
      notes: ''
    });

    this.isPrescriptionModalOpen = true;
  }
}

closePrescriptionModal(): void {
  this.isPrescriptionModalOpen = false;
  this.isSubmittingPrescription = false;
  this.selectedPrescriptionAppointment = null;
}

hasPrescriptionError(controlName: string, errorName?: string): boolean {
  const control = this.prescriptionForm.get(controlName);
  if (!control || !(control.dirty || control.touched)) {
    return false;
  }
  return errorName ? control.hasError(errorName) : control.invalid;
}

submitPrescription(): void {
  if (this.prescriptionForm.invalid) {
    this.prescriptionForm.markAllAsTouched();
    this.medicinesFormArray.controls.forEach((ctrl) => ctrl.markAllAsTouched());
    return;
  }

  this.isSubmittingPrescription = true;
  const raw = this.prescriptionForm.getRawValue();
  const prescriptionId = this.selectedPrescriptionAppointment?.prescriptionId;

  const payload: any = {
    reservationId: Number(raw.reservationId),
    diagnosis: (raw.diagnosis ?? '').trim(),
    notes: (raw.notes ?? '').trim(),
    medicines: (raw.medicines ?? []).map((m: any) => ({
      name: (m.name ?? '').trim(),
      dose: (m.dose ?? '').trim(),
      notes: (m.notes ?? '').trim()
    }))
  };

  if (prescriptionId) {
    payload.id = prescriptionId;
  }

  const request$ = prescriptionId
    ? this.serv.UpdatePrescription(payload)
    : this.serv.CreatePrescription(payload);

  request$.subscribe({
    next: (data: any) => {
      this.isSubmittingPrescription = false;
      this.closePrescriptionModal();
      this.onDatePickerChange(this.selectedDate);

       this.openInvoiceModal(data.data)

      Swal.fire({
        icon: 'success',
        title: prescriptionId ? 'تم تحديث الروشتة بنجاح' : 'تم إصدار الروشتة بنجاح'
      });
    },
    error: () => {
      this.isSubmittingPrescription = false;
    }
  });
}
 openInvoiceModal(invoicebytes:any) {
    this.isLoading = true;
    this.pdfBlobUrl = null;

    // فتح المودال بتاعكم
    if (this.invoiceModal) {
      this.invoiceModal.open();
    }

   
        this.isLoading = false;
   

      const binary = atob(invoicebytes);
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

  
}