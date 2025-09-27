// import { Injectable } from '@angular/core';
// import { BehaviorSubject } from 'rxjs';

// type Theme = 'light' | 'dark';

// @Injectable({ providedIn: 'root' })

// export class ThemeService {
//   private themeSubject = new BehaviorSubject<Theme>('light');
//   theme$ = this.themeSubject.asObservable();

//   constructor() {
//     const savedTheme = (localStorage.getItem('theme') as Theme) || 'light';
//     this.setTheme(savedTheme);
//   }

//   toggleTheme() {
//     const newTheme = this.themeSubject.value === 'light' ? 'dark' : 'light';
//     this.setTheme(newTheme);
//   }

//   setTheme(theme: Theme) {
//     this.themeSubject.next(theme);
//     localStorage.setItem('theme', theme);
//     if (theme === 'dark') {
//       document.documentElement.classList.add('dark');
//       document.body.classList.add('dark:bg-gray-900');
//     } else {
//       document.documentElement.classList.remove('dark');
//       document.body.classList.remove('dark:bg-gray-900');
//     }
//   }
// }


import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';

type Theme = 'light' | 'dark';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private themeSubject = new BehaviorSubject<Theme>('light');
  theme$ = this.themeSubject.asObservable();
  private isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);

    if (this.isBrowser) {
      const savedTheme = (localStorage.getItem('theme') as Theme) || 'light';
      this.setTheme(savedTheme);
    } else {
      // On server, just default to light (no DOM/localStorage access allowed)
      this.themeSubject.next('light');
    }
  }

  toggleTheme() {
    const newTheme = this.themeSubject.value === 'light' ? 'dark' : 'light';
    this.setTheme(newTheme);
  }

  setTheme(theme: Theme) {
    this.themeSubject.next(theme);

    if (this.isBrowser) {
      localStorage.setItem('theme', theme);

      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
        document.body.classList.add('dark:bg-gray-900');
      } else {
        document.documentElement.classList.remove('dark');
        document.body.classList.remove('dark:bg-gray-900');
      }
    }
  }
}
