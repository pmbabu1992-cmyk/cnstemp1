// import { CommonModule } from '@angular/common';
// import { Component, Input, Output, EventEmitter, ElementRef, ViewChild } from '@angular/core';
// import flatpickr from 'flatpickr';
// import { LabelComponent } from '../label/label.component';
// import "flatpickr/dist/flatpickr.css";

// @Component({
//   selector: 'app-date-picker',
//   imports: [CommonModule,LabelComponent],
//   templateUrl: './date-picker.component.html',
//   styles: ``
// })
// export class DatePickerComponent {

//   @Input() id!: string;
//   @Input() mode: 'single' | 'multiple' | 'range' | 'time' = 'single';
//   @Input() defaultDate?: string | Date | string[] | Date[];
//   @Input() label?: string;
//   @Input() placeholder?: string;
//   @Output() dateChange = new EventEmitter<any>();

//   @ViewChild('dateInput', { static: false }) dateInput!: ElementRef<HTMLInputElement>;

//   private flatpickrInstance: flatpickr.Instance | undefined;

//   ngAfterViewInit() {
//     this.flatpickrInstance = flatpickr(this.dateInput.nativeElement, {
//       mode: this.mode,
//       static: true,
//       monthSelectorType: 'static',
//       dateFormat: 'Y-m-d',
//       defaultDate: this.defaultDate,
//       onChange: (selectedDates, dateStr, instance) => {
//         this.dateChange.emit({ selectedDates, dateStr, instance });
//       }
//     });
//   }

//   ngOnDestroy() {
//     if (this.flatpickrInstance) {
//       this.flatpickrInstance.destroy();
//     }
//   }
// }



import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  Component, Input, Output, EventEmitter, ViewChild, ElementRef,
  Inject, NgZone, forwardRef, AfterViewInit, OnDestroy
} from '@angular/core';
import { PLATFORM_ID } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { LabelComponent } from '../label/label.component';

type Mode = 'single' | 'multiple' | 'range' | 'time';

@Component({
  selector: 'app-date-picker',
  standalone: true,
  imports: [CommonModule, LabelComponent],
  templateUrl: './date-picker.component.html',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DatePickerComponent),
      multi: true,
    },
  ],
})
export class DatePickerComponent
  implements AfterViewInit, OnDestroy, ControlValueAccessor {

  @Input() id!: string;
  @Input() label?: string;
  @Input() placeholder = 'dd-mm-yyyy';

  /** 'single' (default), 'multiple', 'range', or 'time' */
  @Input() mode: Mode = 'single';

  /** Initial value(s) for the picker */
  @Input() defaultDate?: string | Date | (string | Date)[];

  /** Date bounds (optional) */
  @Input() minDate: string | Date | null = null;
  @Input() maxDate: string | Date | null = null;

  /** Emit raw flatpickr change payload if you want to listen */
  @Output() dateChange = new EventEmitter<{ selectedDates: Date[]; dateStr: string }>();

  @ViewChild('dateInput', { static: false }) dateInput!: ElementRef<HTMLInputElement>;

  private instance: any;
  private readonly isBrowser: boolean;

  // CVA callbacks
  private onChange: (v: any) => void = () => {};
  private onTouched: () => void = () => {};
  private disabled = false;

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private zone: NgZone
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  // ---- ControlValueAccessor ----
  writeValue(value: any): void {
    if (this.instance) {
      this.instance.setDate(value || null, true);
    } else if (this.dateInput?.nativeElement) {
      this.dateInput.nativeElement.value = value ?? '';
    }
  }
  registerOnChange(fn: any): void { this.onChange = fn; }
  registerOnTouched(fn: any): void { this.onTouched = fn; }
  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    if (this.dateInput?.nativeElement) this.dateInput.nativeElement.disabled = isDisabled;
    if (this.instance) this.instance.set('disable', isDisabled);
  }
  markTouched() { this.onTouched?.(); }

  // ---- Initialize Flatpickr in the browser only ----
  async ngAfterViewInit() {
    if (!this.isBrowser || !this.dateInput?.nativeElement) return;

    this.zone.runOutsideAngular(async () => {
      const mod: any = await import('flatpickr');
      const fp: any = mod.default || mod; // avoid TS overload issues

      const isTime = this.mode === 'time';
      const safeMode: 'single' | 'multiple' | 'range' =
        (['single', 'multiple', 'range'] as const).includes(this.mode as any)
          ? (this.mode as any)
          : 'single';

      this.instance = fp(this.dateInput.nativeElement as HTMLElement, {
        mode: isTime ? 'single' : safeMode,
        enableTime: isTime,
        noCalendar: isTime,
        dateFormat: isTime ? 'H:i' : 'Y-m-d',   // value sent to Angular
        altInput: !isTime,
        altFormat: !isTime ? 'd-m-Y' : undefined, // user-facing format
        allowInput: true,
        disableMobile: true,
        defaultDate: this.defaultDate,
        minDate: this.minDate ?? null,
        maxDate: this.maxDate ?? null,

        onChange: (selectedDates: Date[], dateStr: string) => {
          this.onChange(dateStr || null);
          this.dateChange.emit({ selectedDates, dateStr });
        },
        onOpen: () => this.onTouched?.(),
      });

      if (this.disabled) this.instance.set('disable', true);
    });
  }

  ngOnDestroy() {
    if (this.instance && typeof this.instance.destroy === 'function') {
      this.instance.destroy();
    }
  }
}
