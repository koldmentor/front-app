import { Component, output, signal } from '@angular/core';

@Component({
  selector: 'app-photo-capture',
  templateUrl: './photo-capture.html',
  styleUrl: './photo-capture.scss',
})
export class PhotoCapture {
  readonly photoCaptured = output<Blob>();

  protected readonly previewUrl = signal<string | null>(null);

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      this.previewUrl.set(URL.createObjectURL(file));
      this.photoCaptured.emit(file);
    }
  }

  removePhoto(): void {
    this.previewUrl.set(null);
  }
}
