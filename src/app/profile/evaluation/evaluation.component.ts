import { Component, OnInit, inject, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';

export interface QuickTag {
  id: string;
  label: string;
}

export interface PrescriptionRatingInfo {
  prescriptionCode: string;
  doctorName: string;
  clinicName: string;
  visitDate: string;
}

export interface SubmitPrescriptionRatingPayload {
  tokenOrId: string;
  rating: number;
  tags: string[];
  comment: string | null;
}

@Component({
  selector: 'app-prescription-rating',

  templateUrl: './evaluation.component.html',
  styleUrls: ['./evaluation.component.css']
})
export class PrescriptionRatingComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);

  // استبدل هذا المسار بمسار الـ API الفعلي عندك
  private readonly apiBaseUrl = '/api/prescription-ratings';

  tokenOrId = '';
  prescriptionInfo: PrescriptionRatingInfo | null = null;

  selectedRating = 0;
  selectedTags: string[] = [];
  comment = '';

  isLoadingInfo = false;
  isSubmitting = false;
  isSubmitted = false;
  errorMessage = '';

  readonly ratingLabels: Record<number, string> = {
    1: 'سيئة جداً — نأسف لتجربتك وسنعمل على تحسينها',
    2: 'أقل من المتوقع — هناك نقاط تحتاج تحسين',
    3: 'جيدة — تجربة مقبولة',
    4: 'جيدة جداً — تجربة مريحة وتعليمات واضحة',
    5: 'ممتازة — تجربة رائعة ووضوح تام في الوصفة'
  };

  readonly quickTags: QuickTag[] = [
    { id: 'clear_dosage', label: 'وضوح تعليمات الدواء والجرعات' },
    { id: 'fast_issuance', label: 'سرعة إصدار الوصفة' },
    { id: 'doctor_care', label: 'اهتمام الطبيب وحسن الاستماع' },
    { id: 'clear_explanation', label: 'وضوح شرح الحالة الطبية' },
    { id: 'waiting_time', label: 'قلة وقت الانتظار' }
  ];

  ngOnInit(): void {
    this.route.paramMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        const id = params.get('token') || params.get('id') || '';
        this.tokenOrId = id;

        if (this.tokenOrId) {
          this.loadPrescriptionInfo(this.tokenOrId);
        } else {
          this.errorMessage = 'رابط التقييم غير مكتمل أو غير صالح.';
        }
      });
  }

  loadPrescriptionInfo(id: string): void {
    this.isLoadingInfo = true;
    this.errorMessage = '';

    this.http
      .get<PrescriptionRatingInfo>(`${this.apiBaseUrl}/${encodeURIComponent(id)}`)
      .pipe(
        finalize(() => (this.isLoadingInfo = false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (info) => {
          this.prescriptionInfo = info;
        },
        error: () => {
          this.errorMessage = 'تعذر تحميل بيانات الوصفة المرتبطة بالتقييم.';
        }
      });
  }

  setRating(star: number): void {
    this.selectedRating = star;
    this.errorMessage = '';
  }

  toggleTag(tagId: string): void {
    const index = this.selectedTags.indexOf(tagId);
    if (index > -1) {
      this.selectedTags.splice(index, 1);
    } else {
      this.selectedTags.push(tagId);
    }
  }

  submitRating(): void {
    if (this.selectedRating < 1 || this.selectedRating > 5 || this.isSubmitting) {
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    const payload: SubmitPrescriptionRatingPayload = {
      tokenOrId: this.tokenOrId,
      rating: this.selectedRating,
      tags: [...this.selectedTags],
      comment: this.comment.trim() ? this.comment.trim() : null
    };

    this.http
      .post<void>(`${this.apiBaseUrl}`, payload)
      .pipe(
        finalize(() => (this.isSubmitting = false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => {
          this.isSubmitted = true;
        },
        error: () => {
          this.errorMessage = 'حدث خطأ أثناء إرسال التقييم، يرجى المحاولة مرة أخرى.';
        }
      });
  }
}