import { cleanSummary, formatDate, pageOffset, totalPages } from './format';

describe('format utils', () => {
  it('calcula o total de páginas', () => {
    expect(totalPages(0, 9)).toBe(1);
    expect(totalPages(9, 9)).toBe(1);
    expect(totalPages(10, 9)).toBe(2);
    expect(totalPages(37360, 9)).toBe(4152);
  });

  it('calcula o offset da página', () => {
    expect(pageOffset(1, 9)).toBe(0);
    expect(pageOffset(3, 9)).toBe(18);
    expect(pageOffset(0, 9)).toBe(0);
  });

  it('limpa HTML e entidades dos resumos', () => {
    expect(cleanSummary('<p>Olá &amp; bem-vindo</p> [&hellip;]')).toBe('Olá & bem-vindo…');
    expect(cleanSummary('texto [&#8230;]')).toBe('texto…');
    expect(cleanSummary(null)).toBe('');
  });

  it('formata datas em pt-BR', () => {
    expect(formatDate('2026-12-20T12:00:00Z')).toMatch(/dez/);
    expect(formatDate('invalida')).toBe('');
  });
});
