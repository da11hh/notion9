/**
 * Formula Evaluator
 * Avalia fórmulas do Notion com suporte a funções de lógica, matemática, texto e data
 */

export class FormulaEvaluator {
  private context: Record<string, any>;

  constructor(context: Record<string, any> = {}) {
    this.context = context;
  }

  /**
   * Avalia uma expressão de fórmula
   */
  evaluate(expression: string): any {
    try {
      // Este é um exemplo simplificado
      // Uma implementação completa requer um parser robusto (ANTLR, PEG.js, etc.)
      return this.evaluateExpression(expression);
    } catch (error) {
      console.error('Formula evaluation error:', error);
      return null;
    }
  }

  private evaluateExpression(expr: string): any {
    // Placeholder para implementação completa
    // Aqui você implementaria um parser completo
    return null;
  }

  // ============================================
  // FUNÇÕES DE LÓGICA
  // ============================================

  if(condition: boolean, valueIfTrue: any, valueIfFalse: any): any {
    return condition ? valueIfTrue : valueIfFalse;
  }

  and(...conditions: boolean[]): boolean {
    return conditions.every(c => c);
  }

  or(...conditions: boolean[]): boolean {
    return conditions.some(c => c);
  }

  not(condition: boolean): boolean {
    return !condition;
  }

  empty(value: any): boolean {
    return value === null || value === undefined || value === '';
  }

  // ============================================
  // FUNÇÕES MATEMÁTICAS
  // ============================================

  add(...numbers: number[]): number {
    return numbers.reduce((sum, n) => sum + n, 0);
  }

  subtract(a: number, b: number): number {
    return a - b;
  }

  multiply(...numbers: number[]): number {
    return numbers.reduce((product, n) => product * n, 1);
  }

  divide(a: number, b: number): number {
    if (b === 0) throw new Error('Division by zero');
    return a / b;
  }

  mod(a: number, b: number): number {
    return a % b;
  }

  pow(base: number, exponent: number): number {
    return Math.pow(base, exponent);
  }

  sqrt(n: number): number {
    return Math.sqrt(n);
  }

  abs(n: number): number {
    return Math.abs(n);
  }

  round(n: number, decimals: number = 0): number {
    const factor = Math.pow(10, decimals);
    return Math.round(n * factor) / factor;
  }

  floor(n: number): number {
    return Math.floor(n);
  }

  ceil(n: number): number {
    return Math.ceil(n);
  }

  min(...numbers: number[]): number {
    return Math.min(...numbers);
  }

  max(...numbers: number[]): number {
    return Math.max(...numbers);
  }

  // ============================================
  // FUNÇÕES DE TEXTO
  // ============================================

  concat(...strings: any[]): string {
    return strings.map(s => String(s)).join('');
  }

  join(separator: string, ...strings: any[]): string {
    return strings.map(s => String(s)).join(separator);
  }

  contains(text: string, search: string): boolean {
    return String(text).includes(String(search));
  }

  replace(text: string, search: string, replacement: string): string {
    return String(text).replace(search, replacement);
  }

  replaceAll(text: string, search: string, replacement: string): string {
    return String(text).replaceAll(search, replacement);
  }

  length(text: string): number {
    return String(text).length;
  }

  upper(text: string): string {
    return String(text).toUpperCase();
  }

  lower(text: string): string {
    return String(text).toLowerCase();
  }

  startsWith(text: string, search: string): boolean {
    return String(text).startsWith(String(search));
  }

  endsWith(text: string, search: string): boolean {
    return String(text).endsWith(String(search));
  }

  // ============================================
  // FUNÇÕES DE DATA
  // ============================================

  now(): Date {
    return new Date();
  }

  dateAdd(date: Date, amount: number, unit: 'days' | 'weeks' | 'months' | 'years'): Date {
    const result = new Date(date);
    
    switch (unit) {
      case 'days':
        result.setDate(result.getDate() + amount);
        break;
      case 'weeks':
        result.setDate(result.getDate() + amount * 7);
        break;
      case 'months':
        result.setMonth(result.getMonth() + amount);
        break;
      case 'years':
        result.setFullYear(result.getFullYear() + amount);
        break;
    }
    
    return result;
  }

  dateSubtract(date: Date, amount: number, unit: 'days' | 'weeks' | 'months' | 'years'): Date {
    return this.dateAdd(date, -amount, unit);
  }

  dateBetween(date1: Date, date2: Date, unit: 'days' | 'weeks' | 'months' | 'years'): number {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    const diffMs = d2.getTime() - d1.getTime();
    
    switch (unit) {
      case 'days':
        return Math.floor(diffMs / (1000 * 60 * 60 * 24));
      case 'weeks':
        return Math.floor(diffMs / (1000 * 60 * 60 * 24 * 7));
      case 'months':
        return (d2.getFullYear() - d1.getFullYear()) * 12 + (d2.getMonth() - d1.getMonth());
      case 'years':
        return d2.getFullYear() - d1.getFullYear();
      default:
        return 0;
    }
  }

  formatDate(date: Date, format: string = 'DD/MM/YYYY'): string {
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    
    return format
      .replace('DD', day)
      .replace('MM', month)
      .replace('YYYY', String(year));
  }

  timestamp(date: Date): number {
    return new Date(date).getTime();
  }

  fromTimestamp(timestamp: number): Date {
    return new Date(timestamp);
  }

  year(date: Date): number {
    return new Date(date).getFullYear();
  }

  month(date: Date): number {
    return new Date(date).getMonth() + 1;
  }

  day(date: Date): number {
    return new Date(date).getDate();
  }

  // ============================================
  // FUNÇÕES DE LISTA
  // ============================================

  map<T, R>(list: T[], fn: (item: T) => R): R[] {
    return list.map(fn);
  }

  filter<T>(list: T[], fn: (item: T) => boolean): T[] {
    return list.filter(fn);
  }

  at<T>(list: T[], index: number): T | undefined {
    return list[index];
  }

  first<T>(list: T[]): T | undefined {
    return list[0];
  }

  last<T>(list: T[]): T | undefined {
    return list[list.length - 1];
  }

  slice<T>(list: T[], start: number, end?: number): T[] {
    return list.slice(start, end);
  }

  sort<T>(list: T[], fn?: (a: T, b: T) => number): T[] {
    return [...list].sort(fn);
  }

  reverse<T>(list: T[]): T[] {
    return [...list].reverse();
  }

  unique<T>(list: T[]): T[] {
    return [...new Set(list)];
  }

  flat<T>(list: T[][]): T[] {
    return list.flat();
  }

  // ============================================
  // PROPRIEDADE HELPER
  // ============================================

  prop(propertyName: string): any {
    return this.context[propertyName];
  }
}

/**
 * Exemplo de uso do Formula Evaluator
 */
export function exampleUsage() {
  const context = {
    'Status': 'Em Progresso',
    'Prazo': new Date('2025-11-01'),
    'Prioridade': 'Alta',
    'Progresso': 75,
  };

  const evaluator = new FormulaEvaluator(context);

  // Exemplo 1: Verificar urgência
  const diasRestantes = evaluator.dateBetween(new Date(), context['Prazo'], 'days');
  const urgencia = evaluator.if(
    diasRestantes < 3,
    '🔴 Urgente',
    evaluator.if(
      diasRestantes < 7,
      '🟡 Atenção',
      '🟢 OK'
    )
  );
  console.log('Urgência:', urgencia);

  // Exemplo 2: Calcular status
  const status = evaluator.if(
    evaluator.prop('Status') === 'Concluído',
    '✅ Completo',
    evaluator.concat(
      evaluator.prop('Progresso'),
      '% - ',
      evaluator.prop('Status')
    )
  );
  console.log('Status:', status);

  // Exemplo 3: Validação de prioridade
  const isUrgent = evaluator.and(
    evaluator.prop('Prioridade') === 'Alta',
    diasRestantes < 7
  );
  console.log('É urgente?', isUrgent);
}
