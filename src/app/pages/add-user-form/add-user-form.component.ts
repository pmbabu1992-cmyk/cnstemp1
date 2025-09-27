import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import Swal from 'sweetalert2';
import { DatePickerComponent } from '../../shared/components/form/date-picker/date-picker.component';
import { PageBreadcrumbComponent } from '../../shared/components/common/page-breadcrumb/page-breadcrumb.component';
import { UserPreviewComponent } from '../user-preview/user-preview.component';
import { ActivatedRoute } from '@angular/router';

import { UserPreview, User, UserStatus } from '../user.types';

type PermissionName =
  | 'Device Configuration'
  | 'Alert Management'
  | 'Asset Management'
  | 'User Management'
  | 'System Settings'
  | 'Reports Export';

type PermissionSet = 'Admin' | 'Manager' | 'Viewer' | 'Custom';

@Component({
  selector: 'app-add-user-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DatePickerComponent, PageBreadcrumbComponent, UserPreviewComponent],
  templateUrl: './add-user-form.component.html',
})
export class AddUserFormComponent implements OnInit {

    userId: string | null = null;

  // dropdown options
  readonly departments = ['IT Operations', 'Engineering', 'HR', 'Finance', 'Sales'];
  readonly roles = ['System Administrator', 'Manager', 'Analyst', 'Operator', 'Viewer'];
  readonly permissionSets: PermissionSet[] = ['Admin', 'Manager', 'Viewer', 'Custom'];
  readonly permissionList: PermissionName[] = [
    'Device Configuration',
    'Alert Management',
    'Asset Management',
    'User Management',
    'System Settings',
    'Reports Export',
  ];

  // modal state
  previewOpen = signal(false);

  // form
  form!: FormGroup;

  constructor(private fb: FormBuilder, private route: ActivatedRoute) {}

ngOnInit(): void {
    this.userId = this.route.snapshot.paramMap.get('id');

    if (this.userId) {
      this.loadUserData(this.userId);
    }

    this.form = this.fb.group({
      fullName: [
        '',
        [
          Validators.required,
          Validators.minLength(2),
          Validators.maxLength(50),
          Validators.pattern(/^(?! )(?!.* {2})[A-Za-z]+(?: [A-Za-z]+)*$/),
        ],
      ],
      email: ['', [Validators.required, Validators.email]],
      mobile: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
      altMobile: ['', [Validators.pattern(/^(\d{10})?$/)]],
      employeeId: [
        '',
        [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(20),
          Validators.pattern(/^[A-Za-z0-9-]+$/),
        ],
      ],
      department: ['', Validators.required],
      role: ['', Validators.required],
      userStatus: ['', Validators.required],
      location: [
        '',
        [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(200),
          Validators.pattern(/^(?!\s*$).+/),
        ],
      ],
      joiningDate: ['', Validators.required],
      permissionSet: ['Custom' as PermissionSet, Validators.required],
      permissions: this.fb.array(this.permissionList.map(() => false)),
    });

    this.form
      .get('permissionSet')!
      .valueChanges.subscribe((set: PermissionSet) => this.applyPreset(set));
  }


  // convenience getters
  ctrl(name: string): AbstractControl | null {
    return this.form.get(name);
  }
loadUserData(id: string) {
    // Call your API or service
    // Example:
    // this.userService.getUserById(id).subscribe(user => this.form.patchValue(user));
  }
  get permissionsArray(): FormArray<FormControl<boolean>> {
    return this.form.get('permissions') as FormArray<FormControl<boolean>>;
  }

  isInvalid(ctrl: string): boolean {
    const c = this.form.get(ctrl);
    return !!c && c.touched && c.invalid;
  }

  get selectedPermissions(): PermissionName[] {
    return this.permissionList.filter((_, i) => this.permissionsArray.at(i).value === true);
  }

  // =========================
  //  KEYBOARD BLOCK HELPERS
  // =========================
  private readonly NAV_KEYS = new Set([
    'Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'Tab',
  ]);

  private isCtrlShortcut(e: KeyboardEvent): boolean {
    return e.ctrlKey || e.metaKey; // allow Ctrl/Cmd + A/C/V/X/Z/Y…
  }

  // Names: letters + single spaces (no leading space, no double spaces)
  blockNameKey(e: KeyboardEvent): void {
    if (this.isCtrlShortcut(e) || this.NAV_KEYS.has(e.key)) return;

    const input = e.target as HTMLInputElement;
    const key = e.key;

    // allow letters
    if (/^[A-Za-z]$/.test(key)) return;

    // handle spaces: no leading, and no consecutive spaces
    if (key === ' ') {
      const start = input.selectionStart ?? 0;
      const end = input.selectionEnd ?? 0;
      const val = input.value;

      // Block leading space
      if (start === 0 && end === 0) {
        e.preventDefault();
        return;
      }
      // Block consecutive spaces before caret (when not replacing a selection)
      if (start === end && start > 0 && val[start - 1] === ' ') {
        e.preventDefault();
        return;
      }
      return; // single space is okay
    }

    // everything else blocked
    e.preventDefault();
  }

  handleNamePaste(e: ClipboardEvent): void {
    const input = e.target as HTMLInputElement;
    let text = e.clipboardData?.getData('text') ?? '';
    // keep letters/spaces, collapse spaces, trim leading
    text = text.replace(/[^A-Za-z ]+/g, '').replace(/\s+/g, ' ').replace(/^\s+/, '');
    e.preventDefault();
    // insert at caret
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? input.value.length;
    const newVal = input.value.slice(0, start) + text + input.value.slice(end);
    input.value = newVal;
    this.ctrl('fullName')?.setValue(newVal);
  }

  sanitizeName(e: Event): void {
    const input = e.target as HTMLInputElement;
    let v = input.value.replace(/[^A-Za-z ]+/g, '');
    v = v.replace(/\s+/g, ' ').replace(/^\s+/, '').slice(0, 50);
    input.value = v;
    this.ctrl('fullName')?.setValue(v, { emitEvent: false });
  }

  // Digits only with max length
  blockDigitsKey(e: KeyboardEvent, control: 'mobile' | 'altMobile', maxLen = 10): void {
    if (this.isCtrlShortcut(e) || this.NAV_KEYS.has(e.key)) return;

    const input = e.target as HTMLInputElement;
    const key = e.key;

    // only digits
    if (!/^\d$/.test(key)) {
      e.preventDefault();
      return;
    }
    // max length (allow if selection will replace text)
    const start = input.selectionStart ?? 0;
    const end = input.selectionEnd ?? 0;
    const curLen = input.value.length - (end - start);
    if (curLen >= maxLen) {
      e.preventDefault();
      return;
    }
  }

  handleDigitsPaste(e: ClipboardEvent, control: 'mobile' | 'altMobile', maxLen = 10): void {
    let text = e.clipboardData?.getData('text') ?? '';
    text = text.replace(/\D+/g, '').slice(0, maxLen);
    e.preventDefault();
    const input = e.target as HTMLInputElement;
    input.value = text;
    this.ctrl(control)?.setValue(text);
  }

  sanitizeDigits(e: Event, control: 'mobile' | 'altMobile', maxLen = 10): void {
    const input = e.target as HTMLInputElement;
    const v = (input.value || '').replace(/\D+/g, '').slice(0, maxLen);
    input.value = v;
    this.ctrl(control)?.setValue(v, { emitEvent: false });
  }

  // Employee ID: letters/numbers/hyphen only
  blockEmpIdKey(e: KeyboardEvent, maxLen = 20): void {
    if (this.isCtrlShortcut(e) || this.NAV_KEYS.has(e.key)) return;

    const input = e.target as HTMLInputElement;
    const key = e.key;

    if (!/^[A-Za-z0-9-]$/.test(key)) {
      e.preventDefault();
      return;
    }
    // length cap (respect selection replace)
    const start = input.selectionStart ?? 0;
    const end = input.selectionEnd ?? 0;
    const curLen = input.value.length - (end - start);
    if (curLen >= maxLen) {
      e.preventDefault();
      return;
    }
  }

  handleEmpIdPaste(e: ClipboardEvent, maxLen = 20): void {
    const input = e.target as HTMLInputElement;
    let text = e.clipboardData?.getData('text') ?? '';
    text = text.replace(/[^A-Za-z0-9-]+/g, '').slice(0, maxLen);
    e.preventDefault();
    input.value = text;
    this.ctrl('employeeId')?.setValue(text);
  }

  sanitizeEmpId(e: Event, maxLen = 20): void {
    const input = e.target as HTMLInputElement;
    const v = (input.value || '').replace(/[^A-Za-z0-9-]+/g, '').slice(0, maxLen);
    input.value = v;
    this.ctrl('employeeId')?.setValue(v, { emitEvent: false });
  }

  // ============== presets & submit ==============
private applyPreset(set: PermissionSet): void {
    if (set === 'Custom') return;

    const map: Record<PermissionSet, PermissionName[]> = {
      Admin: [...this.permissionList],
      Manager: [
        'Device Configuration',
        'Alert Management',
        'Asset Management',
        'System Settings',
        'Reports Export',
      ],
      Viewer: ['Reports Export'],
      Custom: [],
    };

    const enabled = new Set(map[set]);
    this.permissionList.forEach((perm, i) => {
      this.permissionsArray.at(i).setValue(enabled.has(perm), { emitEvent: false });
    });
  }
  previewUser: any = null;
// previewLeftFields: { label: string; key: string }[] = [];
// previewRightFields: { label: string; key: string }[] = [];
previewLeftFields: { key: keyof UserPreview; label: string }[] = [
  { key: 'fullName', label: 'Full Name' },
  { key: 'email', label: 'Email' },
  { key: 'mobile', label: 'Mobile' },
  { key: 'altMobile', label: 'Alternate Mobile' },
];

previewRightFields: { key: keyof UserPreview; label: string }[] = [
  { key: 'employeeId', label: 'Employee ID' },
  { key: 'department', label: 'Department' },
  { key: 'role', label: 'Role' },
  { key: 'location', label: 'Location' },
  { key: 'joiningDate', label: 'Joining Date' },
  { key: 'permissionSet', label: 'Permission Set' },
  { key: 'userStatus', label: 'Status' },
];

  currentUser: UserPreview | null = null;

openPreview(): void {
  this.form.markAllAsTouched();
  if (this.form.invalid) {
    Swal.fire({
      icon: 'warning',
      title: 'Please complete the form',
      text: 'Some fields are missing or invalid.',
      confirmButtonText: 'OK',
    });
    return;
  }

  const formValue = this.form.value;
  this.currentUser = {
    ...formValue,
    selectedPermissions: this.selectedPermissions, // <-- add this
  };

  this.previewOpen.set(true);
}


  closePreview(): void {
    this.previewOpen.set(false);
  }

  async submitdummy(): Promise<void> {
    this.closePreview();

    const confirm = await Swal.fire({
      icon: 'question',
      title: 'Submit user?',
      text: 'Please confirm you want to submit this user.',
      showCancelButton: true,
      confirmButtonText: 'Submit',
      cancelButtonText: 'Cancel',
    });
    if (!confirm.isConfirmed) return;

    try {
      await new Promise((res) => setTimeout(res, 800));
      await Swal.fire({
        icon: 'success',
        title: 'User submitted',
        text: 'The user was created successfully.',
        confirmButtonText: 'Done',
      });

      this.form.reset({ permissionSet: 'Custom' });
      this.permissionsArray.controls.forEach((c) => c.setValue(false, { emitEvent: false }));
    } catch {
      await Swal.fire({
        icon: 'error',
        title: 'Submission failed',
        text: 'Something went wrong. Please try again.',
      });
    }
  }
  // ✅ Add this method
  onEdit() {
    // handle the "Edit" action from preview component
    console.log('Edit clicked');
    // For example, you could reopen the form or allow editing:
    // this.form.enable(); 
  }

onPreviewClose() {
  this.previewOpen.set(false);
}

onPreviewEdit() {
  console.log('Edit preview clicked');
  // handle edit logic
  // this.form.patchValue(this.currentUser);
  this.previewOpen.set(false);
}

onPreviewSubmitdummy() {
  console.log('Submit preview clicked');

  Swal.fire({
    title: 'Are you sure?',
    text: "Do you want to submit this user?",
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Yes, submit!',
    cancelButtonText: 'Cancel',
  }).then(async (result) => {
    if (result.isConfirmed) {
      try {
        // Call the submit function directly
        await this.submit();  // <-- note: no emit(), just call it

        // Close the preview modal
        this.previewOpen.set(false);

        // Show success message
        Swal.fire({
          icon: 'success',
          title: 'Submitted successfully',
          showConfirmButton: false,
          timer: 1500,
        });
      } catch (err) {
        console.error('Error submitting user:', err);

        Swal.fire({
          icon: 'error',
          title: 'Submission failed',
          text: 'Please try again later',
        });
      }
    } else {
      console.log('User canceled submit');
    }
  });
}

async submit(): Promise<void> {
  // Remove the confirmation from here
  // this.closePreview(); <-- optional, depends on flow
  try {
    await new Promise((res) => setTimeout(res, 800));

    await Swal.fire({
      icon: 'success',
      title: 'User submitted',
      text: 'The user was created successfully.',
      confirmButtonText: 'Done',
    });

    this.form.reset({ permissionSet: 'Custom' });
    this.permissionsArray.controls.forEach((c) =>
      c.setValue(false, { emitEvent: false })
    );
  } catch {
    await Swal.fire({
      icon: 'error',
      title: 'Submission failed',
      text: 'Something went wrong. Please try again.',
    });
  }
}

onPreviewSubmit() {
  console.log('Submit preview clicked');

  Swal.fire({
    title: 'Are you sure?',
    text: "Do you want to submit this user?",
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Yes, submit!',
    cancelButtonText: 'Cancel',
  }).then(async (result) => {
    if (result.isConfirmed) {
      try {
        // Call the submit function directly (without internal confirmation)
        await this.submit();

        // Close the preview modal
        this.previewOpen.set(false);

        // Optional: you can remove this Swal since submit() already shows success
        // or keep it for a quick auto-close success message
        Swal.fire({
          icon: 'success',
          title: 'Submitted successfully',
          showConfirmButton: false,
          timer: 1500,
        });
      } catch (err) {
        console.error('Error submitting user:', err);

        Swal.fire({
          icon: 'error',
          title: 'Submission failed',
          text: 'Please try again later',
        });
      }
    } else {
      console.log('User canceled submit');
    }
  });
}


}
