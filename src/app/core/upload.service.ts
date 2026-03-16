import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

const PART_SIZE = 10 * 1024 * 1024; // 10 MB

export interface UploadProgress {
  videoId: string;
  fileName: string;
  totalParts: number;
  uploadedParts: number;
  percent: number;
  status: 'uploading' | 'done' | 'error';
  error?: string;
}

interface InitResponse {
  videoId: string;
  uploadId: string;
  s3Key: string;
}

interface PartUrlResponse {
  partNumber: number;
  url: string;
}

@Injectable({ providedIn: 'root' })
export class UploadService {
  private readonly http = inject(HttpClient);

  async upload(
    file: File,
    folderId: string,
    onProgress: (p: UploadProgress) => void,
  ): Promise<void> {
    const totalParts = Math.ceil(file.size / PART_SIZE);

    // 1. Inicializar upload
    const init = await this.http
      .post<InitResponse>(`${environment.apiUrl}/videos/upload/init`, {
        title: file.name.replace(/\.[^.]+$/, ''),
        fileName: file.name,
        fileSizeBytes: file.size,
        contentType: file.type || 'video/mp4',
        folderId,
      })
      .toPromise();

    if (!init) throw new Error('Falha ao iniciar upload');

    const progress: UploadProgress = {
      videoId: init.videoId,
      fileName: file.name,
      totalParts,
      uploadedParts: 0,
      percent: 0,
      status: 'uploading',
    };
    onProgress({ ...progress });

    try {
      // 2. Obter presigned URLs para todas as partes
      const partNumbers = Array.from({ length: totalParts }, (_, i) => i + 1);
      const partUrls = await this.http
        .post<PartUrlResponse[]>(`${environment.apiUrl}/videos/upload/parts`, {
          videoId: init.videoId,
          partNumbers,
        })
        .toPromise();

      if (!partUrls) throw new Error('Falha ao obter URLs de upload');

      // 3. Fazer upload de cada parte diretamente para o R2
      const completedParts: { partNumber: number; etag: string }[] = [];

      for (const { partNumber, url } of partUrls) {
        const start = (partNumber - 1) * PART_SIZE;
        const end = Math.min(start + PART_SIZE, file.size);
        const chunk = file.slice(start, end);

        const response = await fetch(url, {
          method: 'PUT',
          body: chunk,
        });

        if (!response.ok) throw new Error(`Falha na parte ${partNumber}`);

        const etag = response.headers.get('ETag') ?? response.headers.get('etag') ?? '';
        completedParts.push({ partNumber, etag: etag.replace(/"/g, '') });

        progress.uploadedParts = partNumber;
        progress.percent = Math.round((partNumber / totalParts) * 100);
        onProgress({ ...progress });
      }

      // 4. Finalizar upload
      await this.http
        .post(`${environment.apiUrl}/videos/upload/complete`, {
          videoId: init.videoId,
          parts: completedParts,
        })
        .toPromise();

      progress.status = 'done';
      progress.percent = 100;
      onProgress({ ...progress });
    } catch (err) {
      // Abortar em caso de erro
      this.http
        .post(`${environment.apiUrl}/videos/upload/abort`, { videoId: init.videoId })
        .subscribe({ error: () => {} });

      progress.status = 'error';
      progress.error = err instanceof Error ? err.message : 'Erro desconhecido';
      onProgress({ ...progress });
      throw err;
    }
  }
}
