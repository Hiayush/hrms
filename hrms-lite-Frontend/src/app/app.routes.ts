import { Routes } from '@angular/router';

import { Dashboard } from './dashboard/dashboard';
import { Employee } from './employee/employee';
import { ManageAttendance } from './manage-attendance/manage-attendance';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'dashboard'
  },
  {
    path: 'dashboard',
    component: Dashboard
  },
  {
    path: 'employees',
    component: Employee
  },
  {
    path: 'attendance',
    component: ManageAttendance
  },
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];
