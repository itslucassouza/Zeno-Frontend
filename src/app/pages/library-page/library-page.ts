import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { LibraryService } from '../../core/library.service';
import type { Folder } from '../../core/models';

@Component({
  selector: 'app-library-page',
  standalone: true,
  imports: [RouterLink, FormsModule],
  templateUrl: './library-page.html',
  styleUrl: './library-page.scss',
})
export class LibraryPage {
  private readonly library = inject(LibraryService);

  protected readonly folders = signal<Folder[]>([]);
  protected readonly newFolderName = signal('');
  protected readonly creating = signal(false);
  protected readonly showForm = signal(false);

  protected readonly editingId = signal<string | null>(null);
  protected readonly editingName = signal('');
  protected readonly deletingId = signal<string | null>(null);

  constructor() {
    this.loadFolders();
  }

  private loadFolders() {
    this.library.getFolders().subscribe((f) => this.folders.set(f));
  }

  protected openForm() {
    this.showForm.set(true);
    this.newFolderName.set('');
  }

  protected cancelForm() {
    this.showForm.set(false);
  }

  protected createFolder() {
    const name = this.newFolderName().trim();
    if (!name) return;

    this.creating.set(true);
    this.library.createFolder(name).subscribe({
      next: () => {
        this.showForm.set(false);
        this.creating.set(false);
        this.loadFolders();
      },
      error: () => this.creating.set(false),
    });
  }

  protected startRename(folder: Folder, event: Event) {
    event.preventDefault();
    event.stopPropagation();
    this.deletingId.set(null);
    this.editingId.set(folder.id);
    this.editingName.set(folder.name);
  }

  protected saveRename(folder: Folder) {
    const name = this.editingName().trim();
    if (!name || name === folder.name) { this.editingId.set(null); return; }
    this.library.renameFolder(folder.id, name).subscribe({
      next: () => { this.editingId.set(null); this.loadFolders(); },
      error: () => this.editingId.set(null),
    });
  }

  protected cancelRename() { this.editingId.set(null); }

  protected confirmDelete(id: string, event: Event) {
    event.preventDefault();
    event.stopPropagation();
    this.editingId.set(null);
    this.deletingId.set(id);
  }

  protected cancelDelete() { this.deletingId.set(null); }

  protected deleteFolder(id: string) {
    this.library.deleteFolder(id).subscribe({
      next: () => { this.deletingId.set(null); this.loadFolders(); },
      error: () => this.deletingId.set(null),
    });
  }
}
