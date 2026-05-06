import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class LoadingService {
  private activeRequests = 0;
  
  // Angular Signal for global loading state
  readonly isLoading = signal(false);

  show() {
    this.activeRequests++;
    if (!this.isLoading()) {
      this.isLoading.set(true);
    }
  }

  hide() {
    this.activeRequests--;
    if (this.activeRequests <= 0) {
      this.activeRequests = 0;
      this.isLoading.set(false);
    }
  }
}
