import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, TrackByFunction } from '@angular/core';

export type Permission = { name: string; enabled: boolean };

@Component({
  selector: 'app-accsspermissionscard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './accsspermissionscard.component.html'
})
export class AccsspermissionscardComponent {
  @Input() permissions: Permission[] | null = [
    { name: 'Device Configuration', enabled: true },
    { name: 'Alert Management',     enabled: true },
    { name: 'Asset Management',     enabled: true },
    { name: 'User Management',      enabled: false },
    { name: 'System Settings',      enabled: true },
    { name: 'Reports Export',       enabled: true },
  ];

  @Output() edit = new EventEmitter<void>();
  onEditClick() { this.edit.emit(); }

  get leftCol(): Permission[] {
    const list = this.permissions ?? [];
    const mid = Math.ceil(list.length / 2);
    return list.slice(0, mid);
  }
  get rightCol(): Permission[] {
    const list = this.permissions ?? [];
    const mid = Math.ceil(list.length / 2);
    return list.slice(mid);
  }

  trackByName: TrackByFunction<Permission> = (_i, item) => item.name;
}
