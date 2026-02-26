import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';

import { AttendancePayload, AttendanceSummary, HrmsService } from '../service/hrms.service';

@Component({
  selector: 'app-manage-attendance',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './manage-attendance.html',
  styleUrl: './manage-attendance.scss',
})
export class ManageAttendance {
  private readonly hrmsService = inject(HrmsService);
  private readonly fb = inject(FormBuilder);

  form = this.fb.group({
    employee_id: [null as number | null, [Validators.required, Validators.min(1)]],
    date: [this.getTodayDate(), [Validators.required]],
    status: ['Present', [Validators.required]]
  });

  isSubmitting = false;
  submitMessage = '';
  submitError = '';
  submitAttempted = false;
  attendanceData: AttendanceSummary[] = [];
  isLoading = false;
  loadError = '';
  isModalOpen = false;
  employeeFilterId: number | null = null;
  private readonly istFormatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  constructor() {
    this.loadAttendance();
  }

  submitAttendance() {
    this.submitAttempted = true;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.submitMessage = '';
    this.submitError = '';

    const payload = this.form.getRawValue() as AttendancePayload;
    this.hrmsService.createAttendance(payload).subscribe({
      next: () => {
        this.submitMessage = 'Attendance marked successfully.';
        this.form.reset({
          employee_id: null,
          date: this.getTodayDate(),
          status: 'Present'
        });
        this.submitAttempted = false;
        this.isModalOpen = false;
        this.loadAttendance();
      },
      error: (error) => {
        this.submitError = this.extractBackendError(error) || 'Failed to mark attendance.';
        this.isSubmitting = false;
      },
      complete: () => {
        this.isSubmitting = false;
      }
    });
  }

  openMarkAttendance() {
    this.isModalOpen = true;
    this.submitMessage = '';
    this.submitError = '';
  }

  closeMarkAttendance() {
    this.isModalOpen = false;
    this.form.reset({
      employee_id: null,
      date: this.getTodayDate(),
      status: 'Present'
    });
    this.submitAttempted = false;
  }

  loadAttendance() {
    this.isLoading = true;
    this.loadError = '';

    const request = this.employeeFilterId
      ? this.hrmsService.getAttendanceByEmployee(this.employeeFilterId)
      : this.hrmsService.getAttendance();

    request.subscribe({
      next: (data) => {
        if (Array.isArray(data)) {
          this.attendanceData = data;
        } else if (data) {
          this.attendanceData = [data];
        } else {
          this.attendanceData = [];
        }
      },
      error: (error) => {
        this.loadError = this.extractBackendError(error) || 'Failed to load attendance.';
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  applyEmployeeFilter() {
    this.loadAttendance();
  }

  clearEmployeeFilter() {
    this.employeeFilterId = null;
    this.loadAttendance();
  }

  formatIst(value?: string | null) {
    if (!value) {
      return '-';
    }

    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      return '-';
    }

    return this.istFormatter.format(parsed);
  }

  private getTodayDate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private extractBackendError(error: unknown) {
    if (!error || typeof error !== 'object') {
      return '';
    }

    const anyError = error as { error?: unknown; message?: string };
    if (typeof anyError.error === 'string') {
      return anyError.error;
    }

    if (anyError.error && typeof anyError.error === 'object') {
      const errorObj = anyError.error as Record<string, unknown>;
      if (typeof errorObj['detail'] === 'string') {
        return errorObj['detail'];
      }

      const messages = Object.values(errorObj)
        .flatMap((value) => (Array.isArray(value) ? value : [value]))
        .filter((value) => typeof value === 'string') as string[];

      if (messages.length) {
        return messages.join(' ');
      }
    }

    return typeof anyError.message === 'string' ? anyError.message : '';
  }
}
