import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { forkJoin } from 'rxjs';

import { HrmsService } from '../service/hrms.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  private readonly hrmsService = inject(HrmsService);

  isLoading = false;
  loadError = '';
  totalEmployees = 0;
  totalAttendanceToday = 0;
  todayDate = this.getTodayDate();
  todayDisplay = this.formatDateLabel(this.todayDate);

  ngOnInit() {
    this.loadDashboard();
  }

  loadDashboard() {
    this.isLoading = true;
    this.loadError = '';

    forkJoin({
      employees: this.hrmsService.getEmployees(),
      attendance: this.hrmsService.getAttendance(),
    }).subscribe({
      next: ({ employees, attendance }) => {
        this.totalEmployees = employees?.length ?? 0;
        this.totalAttendanceToday = (attendance ?? []).reduce((count, item) => {
          const todayRecords = (item.attendance ?? []).filter(
            (record) => record.date === this.todayDate
          );
          return count + todayRecords.length;
        }, 0);
      },
      error: () => {
        this.loadError = 'Failed to load dashboard stats.';
      },
      complete: () => {
        this.isLoading = false;
      },
    });
  }

  private getTodayDate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private formatDateLabel(dateText: string) {
    const parsed = new Date(`${dateText}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) {
      return dateText;
    }

    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      weekday: 'long',
    }).format(parsed);
  }
}
