import { Pipe, PipeTransform } from '@angular/core';
import { cleanSummary, formatDate } from '../../core/utils/format';

@Pipe({ name: 'dataPtBr' })
export class DataPtBrPipe implements PipeTransform {
  transform(value: string): string {
    return formatDate(value);
  }
}

@Pipe({ name: 'resumo' })
export class ResumoPipe implements PipeTransform {
  transform(value: string, max?: number): string {
    const text = cleanSummary(value);
    if (max && text.length > max) return text.slice(0, max).trimEnd() + '…';
    return text;
  }
}
