import {
  Component,
  EventEmitter,
  inject,
  OnDestroy,
  OnInit,
  Output,
  ViewChild
} from '@angular/core';
import {
  CalendarOptions,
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
import { FormBuilder, FormGroup, NgForm, Validators } from '@angular/forms';
import { ClinicProfileService } from 'src/app/profile/clinic-profile/services/clinic-profile.service';

export interface Appointment {
  id: number;
  startTime: string;
  customerName: string;
  customerPhone: string;
  patientImage?: string;
  serviceName: string;
  status: ReservationStatus;
  amount: number;
  notes?: string;
  medicalFile:number|null
}

export interface Doctor {
  id: number;
  name: string;
  specialization: string;
  image: string;
  startTime: string | null;
  endTime: string | null;
  sessionDuration: number;
  bookedSlots?: Appointment[];
  reservationsCount: number;
}
export interface NewBookingFormModel {
  doctorId: number;
  date: string;
  customerId:number|null
  startTime: string;
  patientName: string;
  patientPhone: string;
  serviceId?: number | null;
  serviceName: string;
  price: number;
  notes: string;
}

export interface AvailableSlotPayload {
  doctor: Doctor;
  date: string;
  startTime: string;
}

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
   noWorkingHoursToday = false;
genders = [
  { id: 1, arName: 'ذكر', enName: 'Male' },
  { id: 0, arName: 'أنثى', enName: 'Female' }
];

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
      debugger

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

    footerRow.appendChild(time);
    footerRow.appendChild(status);

    card.appendChild(topRow);
    card.appendChild(footerRow);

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
      location.reload();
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
    const lang = (this.translate.currentLang || this.translate.defaultLang || 'ar').toLowerCase();
    return lang === 'ar' || lang === 'ae';
  }
}