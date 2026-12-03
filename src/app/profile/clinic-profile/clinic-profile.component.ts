

import { CommonModule } from '@angular/common';
import { Component, ElementRef, HostListener, Input, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ClinicProfileService } from './services/clinic-profile.service';
import { ClinicProfileDto, OfferDto } from './models/ClinicProfileDto.model';
import { ClinicDoctorDto } from './models/ClinicProfileDto.model';
import { environment } from 'src/environments/environment.prod';
import { LoginService } from 'src/app/auth/login/Services/login.service';
import { CurrentUserService } from 'src/app/common/services/current-user.service';
import { TranslateService } from '@ngx-translate/core';
import { Store } from '@ngrx/store';
import { AppService } from 'src/app/app.service';
import { DailyOfferDto } from './models/DailyOfferDto.model';
import Swal from 'sweetalert2';



interface GalleryImage {
  url: string;
  alt: string;
}

interface Review {
  id: number;
  name: string;
  date: string;
  rating: number;
  comment: string;
  initials: string;
}



interface BookingDay {
  date: Date;
  dayName: string;
  dayNumber: number;
  monthName: string;
}

@Component({
  selector: 'app-clinic-profile',

  templateUrl: './clinic-profile.component.html',
  styleUrl: './clinic-profile.component.scss'
})
export class ClinicProfileComponent implements OnInit {
 clinic!:ClinicProfileDto
 doctors:ClinicDoctorDto[]=[]
  offers: OfferDto[]=[]
  @Input() isArabic = true;

  isMobileMenuOpen = false;
  isUserMenuOpen = false;
  store: any;
  currentPrice!: number;
  activateOnlineBooking!: boolean;
  isLogged: boolean=false;



  constructor(private fb: FormBuilder,
    private clinicProfile:ClinicProfileService,
    private actRoute:ActivatedRoute,
    private router: Router,
    private authService: LoginService,
    protected currentUser:CurrentUserService,
    protected translate:TranslateService,
    private eRef: ElementRef,
    private appSetting:AppService,
    private storedata:Store<any>
  ) {

actRoute.paramMap.subscribe((result)=>{
  this.loadClinic( parseInt(result.get("id")!))
})
   this.currentUser.isLoggedIn$.subscribe((result)=>{
   this.isLogged=result;
   alert(this.isLogged)
   }) 
  }

  
   
  loadClinic(id: number) {
    this.clinicProfile.getClinicProfile(id).subscribe((result:any)=>{
      this.clinic=result.data;
      console.log(result.data);
      
      this.activateOnlineBooking=this.clinic.activateOnlineBooking
      this.clinic.logoPath=environment.ImageServer+"/"+this.clinic.logoPath
       this.clinic.bannerPath=environment.ImageServer+"/"+this.clinic.bannerPath

      this.doctors=this.clinic.doctors;
      this.doctors.map((doc:any)=>{
       doc.imagePath=environment.ImageServer+"/"+doc.imagePath
      })
      this.offers=this.clinic.offers
    })
  }

  // Clinic Information

  // Gallery
  galleryImages: GalleryImage[] = [
    {
      url: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=1000',
      alt: 'استقبال العيادة'
    },
    {
      url: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800',
      alt: 'غرفة الانتظار'
    },
    {
      url: 'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=800',
      alt: 'غرفة الكشف'
    },
    {
      url: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=800',
      alt: 'الأجهزة الطبية'
    },
    {
      url: 'https://images.unsplash.com/photo-1631815588090-d4bfec5b1ccb?w=800',
      alt: 'الممر الداخلي'
    }
  ];

  selectedGalleryImage: string | null = null;
  reviews: Review[] = [
    {
      id: 1,
      name: 'مريم أحمد',
      date: 'منذ يومين',
      rating: 5,
      comment: 'تجربة ممتازة، المكان نظيف جداً والتعامل راقٍ، والدكتور مهتم بكل التفاصيل.',
      initials: 'م أ'
    },
    {
      id: 2,
      name: 'أحمد خالد',
      date: 'منذ أسبوع',
      rating: 5,
      comment: 'من أفضل العيادات التي تعاملت معها. الحجز سهل والانتظار قليل.',
      initials: 'أ خ'
    },
    {
      id: 3,
      name: 'نور محمد',
      date: 'منذ أسبوعين',
      rating: 4,
      comment: 'فريق طبي محترم وخدمة ممتازة، بالتأكيد سأكرر الزيارة.',
      initials: 'ن م'
    }
  ];


  // Booking
  currentStep = 1;

  selectedDoctor: ClinicDoctorDto | null = null;
  selectedDate: Date | null = null;
  selectedTime: string | null = null;

  bookingDays: any[] = [];
  availableTimes: string[] = [
  
  ];

  patientForm!: FormGroup;
  bookingConfirmed = false;
  bookingNumber = '';

  ngOnInit(): void {
    this.initializePatientForm();
    this.generateBookingDays();
    this.updateDoctorsPerPage();

  }
  private formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

  initializePatientForm(): void {
    this.patientForm = this.fb.group({
      fullName: ['', [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(100)
      ]],
      phone: ['', [
        Validators.required,
        Validators.pattern(/^05\d{8}$/)
      ]],
      age: ['', [
        Validators.required,
        Validators.min(1),
        Validators.max(120)
      ]],
      gender: ['', Validators.required],
      notes: ['', Validators.maxLength(500)]
    });
  }
generateBookingDays(offers: DailyOfferDto[] = []): void {
  const today = new Date();
  const offersMap = new Map<string, DailyOfferDto>(
    offers.map((offer) => [offer.date, offer])
  );

  this.bookingDays = Array.from({ length: 30 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() + index);

    const dateKey = this.formatDateKey(date);
    const offer = offersMap.get(dateKey);
    debugger
    const originalPrice = offer?.originalPrice ?? 0;
    const finalPrice = offer?.finalPrice ?? originalPrice;
    const discountPercentage = offer?.discountPercentage ?? 0;
    const hasDiscount = discountPercentage > 0 && finalPrice < originalPrice;

    return {
      date,
      dateKey,
      dayName: date.toLocaleDateString('en-us', {
        weekday: 'long'
      }),
      dayNumber: date.getDate(),
      monthName: date.toLocaleDateString('en-us', {
        month: 'short'
      }),
      originalPrice,
      finalPrice,
      discountPercentage,
      hasDiscount,
      discountLabel: hasDiscount
        ? (offer?.discountLabel || `خصم ${discountPercentage}%`)
        : undefined
    };
  });
}

  selectDoctor(doctor: ClinicDoctorDto): void {
  var jump=false;
   
      
      if(!this.isLogged){
        Swal.fire({
    icon: 'warning',
    title: 'تنبيه',
    text: 'لابد من تسجيل الدخول أولاً',
    confirmButtonText: 'تسجيل الدخول',
    showCancelButton: true,
    cancelButtonText: 'إلغاء',
    reverseButtons: true
  }).then((result) => {
    if (result.isConfirmed) {
      this.router.navigate(['/Login']);
    }
  });
      }else{

      
    this.selectedDoctor = doctor;

      
     
      var payload={
        doctorId:this.selectedDoctor?.doctorId,
        startDate:this.formatDateKey(new Date()),
        length:30,
        clinicId:this.clinic.id
      }
          this.clinicProfile
        .GetOffersByDate(payload)
        .subscribe({
          next: (offers) => this.generateBookingDays(offers.data),
          error: () => this.generateBookingDays([])
        });
        

    // الانتقال لخطوة اختيار الموعد
    this.currentStep = 2;
  }
      
   
    }

  
  

  selectDate(day: BookingDay,finalPrice:number): void {
    this.selectedDate = day.date;
    this.currentPrice=finalPrice;
    var payload={
      doctorId:this.selectedDoctor?.doctorId,
      clinicId:this.clinic.id,
      date:this.formatDateOnly(this.selectedDate)

    }

    console.log(payload);
    
    this.clinicProfile.getAvailableTimes(payload).subscribe((result)=>{
      if(result.isSuccess){
        this.availableTimes=result.data.map((ele:any)=>ele.substring(0,5))
      }
    })
  }
 formatDateOnly(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
  selectTime(time: string): void {
    this.selectedTime = time;
  }

  nextStep(): void {
    if (this.currentStep === 1) {
      if (!this.selectedDoctor) return;
      this.currentStep = 2;
      return;
    }

    if (this.currentStep === 2) {
      if (!this.selectedDate || !this.selectedTime) return;
      this.currentStep = 3;
      return;
    }

    if (this.currentStep === 3) {
      this.submitBooking();
    }
  }

  previousStep(): void {
    if (this.currentStep > 1 && this.currentStep < 4) {
      this.currentStep--;
    }
  }

  submitBooking(): void {
    if (this.patientForm.invalid) {
      this.patientForm.markAllAsTouched();
      return;
    }

    if (!this.selectedDoctor || !this.selectedDate || !this.selectedTime) {
      return;
    }

    // هذه بيانات تجريبية لحين ربط الـ API
    this.bookingNumber = 'TB-' + Date.now().toString().slice(-8);
    this.bookingConfirmed = true;
    this.currentStep = 4;

    const bookingData = {
      doctorId: this.selectedDoctor.doctorId,
      date: this.formatDateOnly(this.selectedDate),
      StartAt: this.selectedTime,
      customerName:this.patientForm.get("fullName")?.value,
      customerGender:this.patientForm.get("gender")?.value=="male" ?1 :0,
      customerPhone:this.patientForm.get("phone")?.value,
      customerAge:this.patientForm.get("age")?.value,
      notes:this.patientForm.get("notes")?.value,
      clinicId:this.clinic.id,
      customerId:parseInt(sessionStorage.getItem("customerId")!)
    };

    console.log('Booking data:', bookingData);
    this.clinicProfile.CreateReservation(bookingData).subscribe((result)=>{
      if(result.isSuccess){
        location.href=result.data.invoiceURL
      }
    })
    // هنا يتم استدعاء Booking Service وإرسال البيانات للـ API
  }

  resetBooking(): void {
    this.currentStep = 1;
    this.selectedDoctor = null;
    this.selectedDate = null;
    this.selectedTime = null;
    this.bookingConfirmed = false;
    this.bookingNumber = '';
    this.patientForm.reset();
  }

  get fullNameControl() {
    return this.patientForm.get('fullName');
  }

  get phoneControl() {
    return this.patientForm.get('phone');
  }

  get ageControl() {
    return this.patientForm.get('age');
  }

  get genderControl() {
    return this.patientForm.get('gender');
  }

  openGallery(image: string): void {
    this.selectedGalleryImage = image;
  }

  closeGallery(): void {
    this.selectedGalleryImage = null;
  }



  scrollToDoctors(): void {
    document.getElementById('doctors')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }

  getStars(rating: number): number[] {
    return Array.from({ length: 5 }, (_, i) => i + 1);
  }






cleanHandle(handle: string | null | undefined): string {
  return (handle ?? '').trim().replace(/^@+/, '');
}

cleanWhatsapp(phone: string | null | undefined): string {
  const digits = (phone ?? '').replace(/\D+/g, '');
  if (digits.startsWith('00')) {
    return digits.slice(2);
  }
  if (digits.startsWith('05') && digits.length === 10) {
    return '966' + digits.slice(1);
  }
  return digits;
}

onLoginClick() {
    this.router.navigate(['/Login'], {
      queryParams: { returnUrl: this.router.url }
    });
  }

  onProfileClick() {
    this.isUserMenuOpen = false;
    this.closeMobileMenu();
    // لو عندك مسار بروفايل خاص بالعيادة أو بروفايل عام عدّله هنا
    this.router.navigate(['/profile']);
  }

  onLogoutClick() {
    this.isUserMenuOpen = false;
    this.closeMobileMenu();
    this.authService.Logout();
  }

  toggleUserMenu(event: Event) {
    event.stopPropagation();
    this.isUserMenuOpen = !this.isUserMenuOpen;
  }

  toggleLanguage() {
    this.isArabic = !this.isArabic;
    var currentLang=this.translate.currentLang=="ae" 
    ?this.translate.use("en")
    :this.translate.use("ae")
  }

  toggleMobileMenu() {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  closeMobileMenu() {
    this.isMobileMenuOpen = false;
  }

  scrollToBooking() {
    const el = document.getElementById('booking');
    el?.scrollIntoView({ behavior: 'smooth' });
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event) {
    if (!this.eRef.nativeElement.contains(event.target)) {
      this.isUserMenuOpen = false;
    }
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
    doctorSlideIndex = 0;
doctorsPerPage = 3;



@HostListener('window:resize')
onResize(): void {
  this.updateDoctorsPerPage();
}

private updateDoctorsPerPage(): void {
  if (typeof window === 'undefined') return;
  if (window.innerWidth < 768) {
    this.doctorsPerPage = 1;
  } else if (window.innerWidth < 1024) {
    this.doctorsPerPage = 2;
  } else {
    this.doctorsPerPage = 3;
  }
  this.clampDoctorSlide();
}

get visibleDoctors() {
  if (!this.doctors?.length) return [];
  const start = this.doctorSlideIndex;
  const end = Math.min(start + this.doctorsPerPage, this.doctors.length);
  return this.doctors.slice(start, end);
}

get doctorSlideDots(): number[] {
  if (!this.doctors?.length || this.doctors.length <= this.doctorsPerPage) {
    return [];
  }
  const maxStart = this.doctors.length - this.doctorsPerPage;
  return Array.from({ length: maxStart + 1 }, (_, i) => i);
}

prevDoctorSlide(): void {
  if (!this.doctors?.length) return;
  const maxStart = Math.max(0, this.doctors.length - this.doctorsPerPage);
  this.doctorSlideIndex = this.doctorSlideIndex > 0 ? this.doctorSlideIndex - 1 : maxStart;
}

nextDoctorSlide(): void {
  if (!this.doctors?.length) return;
  const maxStart = Math.max(0, this.doctors.length - this.doctorsPerPage);
  this.doctorSlideIndex = this.doctorSlideIndex < maxStart ? this.doctorSlideIndex + 1 : 0;
}

goToDoctorSlide(index: number): void {
  const maxStart = Math.max(0, this.doctors.length - this.doctorsPerPage);
  this.doctorSlideIndex = Math.max(0, Math.min(index, maxStart));
}

private clampDoctorSlide(): void {
  const maxStart = Math.max(0, (this.doctors?.length || 0) - this.doctorsPerPage);
  if (this.doctorSlideIndex > maxStart) {
    this.doctorSlideIndex = maxStart;
  }
}

}