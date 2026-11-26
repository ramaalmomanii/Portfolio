import { Injectable, signal } from '@angular/core';

/** Opens and closes the live CV builder from anywhere in the page. */
@Injectable({ providedIn: 'root' })
export class CvBuilderService {
  readonly isOpen = signal(false);

  open() {
    this.isOpen.set(true);
  }

  close() {
    this.isOpen.set(false);
  }
}
