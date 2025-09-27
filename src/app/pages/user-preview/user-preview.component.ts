import { Component, Input, Output, EventEmitter, WritableSignal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserPreview, User, UserStatus } from '../user.types';


@Component({
  selector: 'app-user-preview',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './user-preview.component.html'   // ✅ Correct template
})
export class UserPreviewComponent {
  currentUser: UserPreview | null = null;

  // @Input() open = signal(false);
  @Input() open!: WritableSignal<boolean>;

    @Input() showSubmit: boolean = true;


  @Input() user: UserPreview | null = null;

  @Input() leftFields: { key: keyof UserPreview; label: string }[] = [];
  @Input() rightFields: { key: keyof UserPreview; label: string }[] = [];

  @Output() close = new EventEmitter<void>();
  @Output() edit = new EventEmitter<void>();
  @Output() submit = new EventEmitter<void>();

  getValue(key: keyof UserPreview): string {
    const val = this.user?.[key];

    // Format joiningDate as locale string
    if (key === 'joiningDate') {
      if (!val) return '—';
      const d = new Date(String(val));
      return isNaN(d.getTime()) ? String(val) : d.toLocaleDateString();
    }

    // Handle array values (permissions)
    if (Array.isArray(val)) return val.join(', ');

    // Handle null/undefined/empty string
    if (val === null || val === undefined || String(val).trim() === '') return '—';

    return String(val);
  }

  onClose() { this.close.emit(); }
  onEdit() { this.edit.emit(); }
  onSubmit() { this.submit.emit(); }
}
