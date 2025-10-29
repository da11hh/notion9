/**
 * Rollup Property Component
 * Calcula e exibe agregações de dados de um database relacionado
 */

import { useMemo } from 'react';
import type { AdvancedDatabaseField, RollupFieldConfig, RollupCalculation } from '@/types/notion-advanced';

interface RollupPropertyProps {
  field: AdvancedDatabaseField;
  relationData: any[]; // Dados das páginas relacionadas
}

export function RollupProperty({ field, relationData = [] }: RollupPropertyProps) {
  const rollupConfig = field.rollupConfig as RollupFieldConfig;

  const calculateRollup = (
    data: any[],
    targetProperty: string,
    calculation: RollupCalculation
  ): any => {
    if (!data || data.length === 0) {
      return calculation.startsWith('count') ? 0 : null;
    }

    const values = data
      .map(item => item[targetProperty])
      .filter(v => v !== null && v !== undefined);

    switch (calculation) {
      case 'show_original':
        return values.join(', ');

      case 'count_all':
        return data.length;

      case 'count_values':
        return values.length;

      case 'count_unique_values':
        return new Set(values).size;

      case 'count_empty':
        return data.length - values.length;

      case 'percent_empty':
        return data.length > 0 
          ? Math.round(((data.length - values.length) / data.length) * 100) 
          : 0;

      case 'percent_not_empty':
        return data.length > 0 
          ? Math.round((values.length / data.length) * 100) 
          : 0;

      case 'sum':
        return values.reduce((sum, val) => sum + (Number(val) || 0), 0);

      case 'average':
        if (values.length === 0) return 0;
        const sum = values.reduce((s, val) => s + (Number(val) || 0), 0);
        return Math.round((sum / values.length) * 100) / 100;

      case 'median':
        if (values.length === 0) return 0;
        const sorted = values.map(v => Number(v)).sort((a, b) => a - b);
        const mid = Math.floor(sorted.length / 2);
        return sorted.length % 2 === 0
          ? (sorted[mid - 1] + sorted[mid]) / 2
          : sorted[mid];

      case 'min':
        return Math.min(...values.map(v => Number(v)));

      case 'max':
        return Math.max(...values.map(v => Number(v)));

      case 'range':
        const nums = values.map(v => Number(v));
        return Math.max(...nums) - Math.min(...nums);

      case 'earliest_date':
        const dates = values.map(v => new Date(v));
        return new Date(Math.min(...dates.map(d => d.getTime())));

      case 'latest_date':
        const latestDates = values.map(v => new Date(v));
        return new Date(Math.max(...latestDates.map(d => d.getTime())));

      case 'date_range':
        const allDates = values.map(v => new Date(v));
        const earliest = new Date(Math.min(...allDates.map(d => d.getTime())));
        const latest = new Date(Math.max(...allDates.map(d => d.getTime())));
        const diffDays = Math.ceil((latest.getTime() - earliest.getTime()) / (1000 * 60 * 60 * 24));
        return `${diffDays} dias`;

      default:
        return null;
    }
  };

  const result = useMemo(() => {
    if (!rollupConfig) return null;
    return calculateRollup(
      relationData,
      rollupConfig.targetPropertyId,
      rollupConfig.calculation
    );
  }, [relationData, rollupConfig]);

  const formatResult = (value: any, calculation: RollupCalculation): string => {
    if (value === null || value === undefined) return '-';

    if (calculation.includes('percent')) {
      return `${value}%`;
    }

    if (calculation.includes('date') && value instanceof Date) {
      return value.toLocaleDateString('pt-BR');
    }

    if (typeof value === 'number') {
      return value.toLocaleString('pt-BR', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      });
    }

    return String(value);
  };

  return (
    <div className="px-2 py-1 text-sm text-muted-foreground">
      {rollupConfig ? formatResult(result, rollupConfig.calculation) : '-'}
    </div>
  );
}

/**
 * Rollup Configuration Editor
 * Interface para configurar um rollup property
 */
interface RollupEditorProps {
  config: RollupFieldConfig;
  onChange: (config: RollupFieldConfig) => void;
  availableRelations: Array<{ id: string; name: string }>;
  availableProperties: Array<{ id: string; name: string; type: string }>;
}

export function RollupEditor({ 
  config, 
  onChange, 
  availableRelations,
  availableProperties 
}: RollupEditorProps) {
  const calculations: Array<{ value: RollupCalculation; label: string }> = [
    { value: 'show_original', label: 'Mostrar original' },
    { value: 'count_all', label: 'Contar todos' },
    { value: 'count_values', label: 'Contar valores' },
    { value: 'count_unique_values', label: 'Contar valores únicos' },
    { value: 'count_empty', label: 'Contar vazios' },
    { value: 'percent_empty', label: 'Porcentagem vazio' },
    { value: 'percent_not_empty', label: 'Porcentagem não vazio' },
    { value: 'sum', label: 'Soma' },
    { value: 'average', label: 'Média' },
    { value: 'median', label: 'Mediana' },
    { value: 'min', label: 'Mínimo' },
    { value: 'max', label: 'Máximo' },
    { value: 'range', label: 'Intervalo' },
    { value: 'earliest_date', label: 'Data mais antiga' },
    { value: 'latest_date', label: 'Data mais recente' },
    { value: 'date_range', label: 'Período' },
  ];

  return (
    <div className="space-y-4">
      <div>
        <label className="text-sm font-medium">Relation</label>
        <select
          value={config.relationPropertyId}
          onChange={(e) => onChange({ ...config, relationPropertyId: e.target.value })}
          className="w-full mt-1 px-3 py-2 border rounded-md"
        >
          <option value="">Selecione uma relation...</option>
          {availableRelations.map((rel) => (
            <option key={rel.id} value={rel.id}>
              {rel.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-sm font-medium">Propriedade</label>
        <select
          value={config.targetPropertyId}
          onChange={(e) => onChange({ ...config, targetPropertyId: e.target.value })}
          className="w-full mt-1 px-3 py-2 border rounded-md"
        >
          <option value="">Selecione uma propriedade...</option>
          {availableProperties.map((prop) => (
            <option key={prop.id} value={prop.id}>
              {prop.name} ({prop.type})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-sm font-medium">Cálculo</label>
        <select
          value={config.calculation}
          onChange={(e) => onChange({ ...config, calculation: e.target.value as RollupCalculation })}
          className="w-full mt-1 px-3 py-2 border rounded-md"
        >
          {calculations.map((calc) => (
            <option key={calc.value} value={calc.value}>
              {calc.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
