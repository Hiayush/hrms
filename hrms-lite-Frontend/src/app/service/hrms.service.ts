import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface EmployeeCreatePayload {
  full_name: string;
  email: string;
  department: string;
}

export interface EmployeeRecord extends EmployeeCreatePayload {
  id?: number | string;
  employee_id?: number | string;
  created_at?: string;
  updated_at?: string;
}

export interface AttendancePayload {
  employee_id: number;
  date: string;
  status: string;
}

export interface AttendanceRecord {
  date: string;
  status: string;
  created_at?: string;
}

export interface AttendanceEmployee {
  employee_id: number;
  full_name: string;
  email: string;
  department: string;
  created_at?: string;
}

export interface AttendanceSummary {
  employee: AttendanceEmployee;
  attendance: AttendanceRecord[];
}

@Injectable({
  providedIn: 'root'
})
export class HrmsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'https://hrms-backend-1-gr8w.onrender.com';

  createEmployee(payload: EmployeeCreatePayload) {
    return this.http.post(`${this.baseUrl}/employees`, payload);
  }

  getEmployees() {
    return this.http.get<EmployeeRecord[]>(`${this.baseUrl}/employees`);
  }

  deleteEmployee(id: number | string) {
    return this.http.delete(`${this.baseUrl}/employees/${id}`);
  }

  createAttendance(payload: AttendancePayload) {
    return this.http.post(`${this.baseUrl}/attendance`, payload);
  }

  getAttendance() {
    return this.http.get<AttendanceSummary[]>(`${this.baseUrl}/attendance`);
  }

  getAttendanceByEmployee(id: number | string) {
    return this.http.get<AttendanceSummary | AttendanceSummary[]>(
      `${this.baseUrl}/attendance/employee/${id}`
    );
  }
}
