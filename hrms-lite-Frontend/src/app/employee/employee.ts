import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';

import { EmployeeCreatePayload, EmployeeRecord, HrmsService } from '../service/hrms.service';

@Component({
  selector: 'app-employee',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './employee.html',
  styleUrl: './employee.scss',
})
export class Employee implements OnInit {
  private readonly hrmsService = inject(HrmsService);
  private readonly fb = inject(FormBuilder);

  form = this.fb.group({
    full_name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    department: ['', [Validators.required, Validators.minLength(2)]]
  });

  isSubmitting = false;
  submitMessage = '';
  submitError = '';
  submitAttempted = false;
  isLoading = false;
  loadError = '';
  employees: EmployeeRecord[] = [];
  isModalOpen = false;
  searchTerm = '';
  deleteIdInProgress: number | string | null = null;
  private readonly istFormatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  ngOnInit() {
    this.loadEmployees();
  }

  loadEmployees() {
    this.isLoading = true;
    this.loadError = '';

    this.hrmsService.getEmployees().subscribe({
      next: (data) => {
        this.employees = data ?? [];
        console.log(this.employees);
        
      },
      error: () => {
        this.loadError = 'Failed to load employees. Please refresh.';
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  openAddEmployee() {
    this.isModalOpen = true;
    this.submitMessage = '';
    this.submitError = '';
  }

  closeAddEmployee() {
    this.isModalOpen = false;
    this.form.reset();
    this.submitAttempted = false;
  }

  submitEmployee() {
    this.submitAttempted = true;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.submitMessage = '';
    this.submitError = '';

    const payload = this.form.getRawValue() as EmployeeCreatePayload;

    this.hrmsService.createEmployee(payload).subscribe({
      next: () => {
        this.submitMessage = 'Employee created successfully.';
        this.form.reset();
        this.submitAttempted = false;
        this.loadEmployees();
        this.isModalOpen = false;
      },
      error: (error) => {
        this.submitError = this.extractBackendError(error) || 'Failed to create employee. Please try again.';
        this.isSubmitting = false;
      },
      complete: () => {
        this.isSubmitting = false;
      }
    });
  }

  deleteEmployee(employee: EmployeeRecord) {
    const employeeId = employee.employee_id ?? employee.id;
    if (!employeeId) {
      this.loadError = 'Unable to delete: missing employee id.';
      return;
    }

    const confirmed = window.confirm('Are you sure you want to delete this employee?');
    if (!confirmed) {
      return;
    }

    this.deleteIdInProgress = employeeId;
    this.hrmsService.deleteEmployee(employeeId).subscribe({
      next: () => {
        this.employees = this.employees.filter((item) => {
          const currentId = item.employee_id ?? item.id;
          return currentId !== employeeId;
        });
      },
      error: (error) => {
        this.loadError = this.extractBackendError(error) || 'Failed to delete employee.';
      },
      complete: () => {
        this.deleteIdInProgress = null;
      }
    });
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

  get filteredEmployees() {
    const term = this.searchTerm.trim().toLowerCase();
    if (!term) {
      return this.employees;
    }

    return this.employees.filter((employee) => {
      const id = (employee.employee_id ?? employee.id ?? '').toString().toLowerCase();
      const fullName = (employee.full_name ?? '').toLowerCase();
      const email = (employee.email ?? '').toLowerCase();
      const department = (employee.department ?? '').toLowerCase();

      return (
        id.includes(term) ||
        fullName.includes(term) ||
        email.includes(term) ||
        department.includes(term)
      );
    });
  }
}
