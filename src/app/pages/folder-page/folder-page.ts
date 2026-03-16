import { Component, inject, signal, effect, ElementRef, viewChild } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { LibraryService } from '../../core/library.service';
import { UploadService, type UploadProgress } from '../../core/upload.service';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';
import { formatBytes, type Video } from '../../core/models';

@Component({
  selector: 'app-folder-page',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './folder-page.html',
  styleUrl: './folder-page.scss',
})
export class FolderPage {
  private readonly library = inject(LibraryService);
  private readonly uploader = inject(UploadService);
  private readonly route = inject(ActivatedRoute);

  private readonly fileInput = viewChild<ElementRef<HTMLInputElement>>('fileInput');

  protected readonly folderId = toSignal(
    this.route.paramMap.pipe(map((p) => p.get('folderId') ?? '')),
    { initialValue: '' },
  );

  protected readonly videos = signal<Video[]>([]);
  protected readonly uploads = signal<UploadProgress[]>([]);
  protected readonly formatBytes = formatBytes;

  protected readonly editingId = signal<string | null>(null);
  protected readonly editingTitle = signal('');
  protected readonly deletingId = signal<string | null>(null);
  protected readonly playingVideo = signal<Video | null>(null);

  constructor() {
    effect(() => {
      const id = this.folderId();
      if (id) this.loadVideos();
      else this.videos.set([]);
    });
  }

  private loadVideos() {
    const id = this.folderId();
    if (id) this.library.getVideos(id).subscribe((v) => this.videos.set(v));
  }

  protected pickFiles() {
    this.fileInput()?.nativeElement.click();
  }

  protected async onFilesSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    input.value = '';

    const folderId = this.folderId();
    if (!folderId || files.length === 0) return;

    for (const file of files) {
      await this.uploader.upload(file, folderId, (progress) => {
        this.uploads.update((prev) => {
          const idx = prev.findIndex((u) => u.videoId === progress.videoId);
          if (idx >= 0) {
            const updated = [...prev];
            updated[idx] = progress;
            return updated;
          }
          return [...prev, progress];
        });

        if (progress.status === 'done') {
          this.loadVideos();
          setTimeout(() => {
            this.uploads.update((prev) =>
              prev.filter((u) => u.videoId !== progress.videoId),
            );
          }, 2000);
        }
      });
    }
  }

  protected playVideo(video: Video) { this.playingVideo.set(video); }
  protected closePlayer() { this.playingVideo.set(null); }

  protected startEdit(video: Video) {
    this.editingId.set(video.id);
    this.editingTitle.set(video.title);
  }

  protected async saveEdit(video: Video) {
    const title = this.editingTitle().trim();
    if (!title || title === video.title) { this.editingId.set(null); return; }
    await this.library.renameVideo(video.id, title).toPromise();
    this.editingId.set(null);
    this.loadVideos();
  }

  protected cancelEdit() { this.editingId.set(null); }

  protected confirmDelete(id: string) { this.deletingId.set(id); }
  protected cancelDelete() { this.deletingId.set(null); }

  protected async deleteVideo(id: string) {
    await this.library.deleteVideo(id).toPromise();
    this.deletingId.set(null);
    this.loadVideos();
  }
}
