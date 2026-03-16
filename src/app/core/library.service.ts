import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import type { Folder, Video } from './models';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class LibraryService {
  private readonly http = inject(HttpClient);

  getFolders() {
    return this.http.get<Folder[]>(`${environment.apiUrl}/folders`);
  }

  createFolder(name: string) {
    return this.http.post<Folder>(`${environment.apiUrl}/folders`, { name });
  }

  renameFolder(id: string, name: string) {
    return this.http.put<Folder>(`${environment.apiUrl}/folders/${id}`, { name });
  }

  deleteFolder(id: string) {
    return this.http.delete(`${environment.apiUrl}/folders/${id}`);
  }

  getVideos(folderId?: string) {
    const url = `${environment.apiUrl}/videos`;
    if (folderId) {
      return this.http.get<Video[]>(url, { params: { folderId } });
    }
    return this.http.get<Video[]>(url);
  }

  getVideo(id: string) {
    return this.http.get<Video>(`${environment.apiUrl}/videos/${id}`);
  }

  deleteVideo(id: string) {
    return this.http.delete(`${environment.apiUrl}/videos/${id}`);
  }

  renameVideo(id: string, title: string) {
    return this.http.put<Video>(`${environment.apiUrl}/videos/${id}`, { title });
  }
}
