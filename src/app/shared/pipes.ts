import { Pipe, PipeTransform } from '@angular/core';

/**
 * Mirrors NewPipe's Localization.getDurationString()
 * Converts seconds -> "H:MM:SS" or "MM:SS"
 */
@Pipe({ name: 'duration', standalone: true })
export class DurationPipe implements PipeTransform {
  transform(seconds: number): string {
    if (seconds < 0) return 'LIVE';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) {
      return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m}:${s.toString().padStart(2, '0')}`;
  }
}

/**
 * Mirrors NewPipe's Localization.shortCount()
 * Converts large numbers -> "1.4B", "245K" etc.
 */
@Pipe({ name: 'shortCount', standalone: true })
export class ShortCountPipe implements PipeTransform {
  transform(count: number | undefined): string {
    if (count == null) return '';
    if (count >= 1_000_000_000) return `${(count / 1_000_000_000).toFixed(1)}B`;
    if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
    if (count >= 1_000) return `${(count / 1_000).toFixed(0)}K`;
    return count.toString();
  }
}

/**
 * Converts bytes to human-readable file size
 */
@Pipe({ name: 'fileSize', standalone: true })
export class FileSizePipe implements PipeTransform {
  transform(bytes: number): string {
    if (bytes >= 1_073_741_824) return `${(bytes / 1_073_741_824).toFixed(1)} GB`;
    if (bytes >= 1_048_576) return `${(bytes / 1_048_576).toFixed(1)} MB`;
    if (bytes >= 1_024) return `${(bytes / 1_024).toFixed(0)} KB`;
    return `${bytes} B`;
  }
}
