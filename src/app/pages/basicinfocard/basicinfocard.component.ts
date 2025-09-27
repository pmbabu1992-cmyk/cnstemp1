import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

export type BasicInfo = {
  fullName: string;
  role: string;
  email: string;
  company: string;
  joined: string;
};

@Component({
  selector: 'app-basicinfocard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './basicinfocard.component.html'
})
export class BasicinfocardComponent {
  // Make input optional; parent may pass undefined during init.
  @Input() data?: BasicInfo;

  @Output() edit = new EventEmitter<void>();
  onEditClick() { this.edit.emit(); }

  // Internal fallback data
  private readonly fallback: BasicInfo = {
    fullName: 'Raman',
    role: 'System Administrator',
    email: 'raman@cssense.com',
    company: 'C&S Electric',
    joined: 'Joined March 2023',
  };

  // Always use a non-undefined model in template/getters
  get model(): BasicInfo {
    return this.data ?? this.fallback;
  }

  get letter(): string {
    const first = this.model.fullName?.trim()?.[0] ?? '';
    return first.toUpperCase();
  }
}
