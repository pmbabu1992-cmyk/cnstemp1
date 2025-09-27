import {
  Component,
  Input,
  Output,
  EventEmitter,
  ElementRef,
  ViewChild,
  Inject,
  NgZone,
  AfterViewInit,
  OnDestroy,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';

@Component({
  selector: 'app-time-picker',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './time-picker.component.html',
})
export class TimePickerComponent implements AfterViewInit, OnDestroy, OnChanges {
  @Input() id!: string;
  @Input() label: string = 'Time Select Input';
  @Input() placeholder: string = 'Select time';
  @Input() defaultTime?: string | Date;
  @Input() time24hr: boolean = false; // optional toggle

  @Output() timeChange = new EventEmitter<string>();

  @ViewChild('timeInput', { static: false }) timeInput!: ElementRef<HTMLInputElement>;

  private isBrowser: boolean;
  private flatpickrInstance: any | null = null;

  constructor(@Inject(PLATFORM_ID) platformId: Object, private ngZone: NgZone) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  async ngAfterViewInit(): Promise<void> {
    if (!this.isBrowser) return;
    await this.initFlatpickr();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.isBrowser || !this.flatpickrInstance) return;

    if (changes['defaultTime']) {
      try {
        this.flatpickrInstance.setDate(this.defaultTime ?? null, true);
      } catch {}
    }
    if (changes['time24hr']) {
      this.flatpickrInstance.set({
        time_24hr: this.time24hr,
        dateFormat: this.time24hr ? 'H:i' : 'h:i K',
      });
    }
  }

  private async initFlatpickr(): Promise<void> {
    this.ngZone.runOutsideAngular(async () => {
      // Lazy-load ONLY in the browser to avoid `navigator is not defined` in SSR
      const { default: flatpickr } = await import('flatpickr');

      this.flatpickrInstance = flatpickr(this.timeInput.nativeElement, {
        enableTime: true,
        noCalendar: true,
        dateFormat: this.time24hr ? 'H:i' : 'h:i K',
        time_24hr: this.time24hr,
        minuteIncrement: 1,
        defaultDate: this.defaultTime,
        onChange: (_selected: Date[], dateStr: string) => {
          this.ngZone.run(() => this.timeChange.emit(dateStr)); // back into Angular
        },
      });
    });
  }

  ngOnDestroy(): void {
    if (this.flatpickrInstance && typeof this.flatpickrInstance.destroy === 'function') {
      this.flatpickrInstance.destroy();
      this.flatpickrInstance = null;
    }
  }
}
