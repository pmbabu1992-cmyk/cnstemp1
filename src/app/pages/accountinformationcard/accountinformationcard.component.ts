import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

export type AccountInfo = {
  fullName: string;
  email: string;
  phone: string;
  department: string;
  employeeId: string;
  location: string;
};

@Component({
  selector: 'app-accountinformationcard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './accountinformationcard.component.html'
})
export class AccountinformationcardComponent {
  @Output() edit = new EventEmitter<void>();
  onEditClick() { this.edit.emit(); }

  // Fallback so template never reads from undefined
  private readonly fallback: AccountInfo = {
    fullName: 'Raman',
    email: 'raman@cssense.com',
    phone: '99000 99000',
    department: 'IT Operations',
    employeeId: 'EMP-001234',
    location: 'Building A, Floor 3',
  };

  private _model: AccountInfo = this.fallback;

  @Input() set data(val: AccountInfo | null | undefined) {
    this._model = val ?? this.fallback;
  }
  get model(): AccountInfo {
    return this._model;
  }
}
