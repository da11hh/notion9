/**
 * Relation Property Component
 * Permite selecionar e visualizar páginas relacionadas de outro database
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { X, Plus } from 'lucide-react';
import type { AdvancedDatabaseField, RelationFieldConfig } from '@/types/notion-advanced';

interface RelationPropertyProps {
  field: AdvancedDatabaseField;
  value: string[]; // Array de IDs relacionados
  onChange: (value: string[]) => void;
  disabled?: boolean;
}

export function RelationProperty({ field, value = [], onChange, disabled }: RelationPropertyProps) {
  const [open, setOpen] = useState(false);
  const relationConfig = field.relationConfig as RelationFieldConfig;

  // Buscar páginas do database relacionado
  const getRelatedPages = () => {
    // Implementação: buscar páginas do database targetDatabaseId
    // Para este exemplo, retornamos dados mock
    return [
      { id: '1', title: 'Tarefa 1', icon: '✓' },
      { id: '2', title: 'Tarefa 2', icon: '✓' },
      { id: '3', title: 'Tarefa 3', icon: '✓' },
    ];
  };

  const availablePages = getRelatedPages();
  const selectedPages = availablePages.filter(page => value.includes(page.id));
  const limit ToSingle = relationConfig?.limitToSingle || false;

  const handleSelect = (pageId: string) => {
    if (limitToSingle) {
      onChange([pageId]);
    } else {
      if (value.includes(pageId)) {
        onChange(value.filter(id => id !== pageId));
      } else {
        onChange([...value, pageId]);
      }
    }
  };

  const handleRemove = (pageId: string) => {
    onChange(value.filter(id => id !== pageId));
  };

  return (
    <div className="space-y-2">
      {/* Selected Pages */}
      {selectedPages.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedPages.map((page) => (
            <div
              key={page.id}
              className="flex items-center gap-1 px-2 py-1 bg-secondary rounded-md text-sm"
            >
              <span>{page.icon}</span>
              <span>{page.title}</span>
              {!disabled && (
                <button
                  onClick={() => handleRemove(page.id)}
                  className="ml-1 hover:bg-muted rounded p-0.5"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add Relation Button */}
      {!disabled && (!limitToSingle || selectedPages.length === 0) && (
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="h-8">
              <Plus className="h-4 w-4 mr-1" />
              {selectedPages.length > 0 ? 'Adicionar mais' : 'Adicionar relação'}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 p-0" align="start">
            <Command>
              <CommandInput placeholder="Buscar página..." />
              <CommandEmpty>Nenhuma página encontrada.</CommandEmpty>
              <CommandGroup className="max-h-64 overflow-auto">
                {availablePages.map((page) => (
                  <CommandItem
                    key={page.id}
                    value={page.id}
                    onSelect={() => {
                      handleSelect(page.id);
                      if (limitToSingle) setOpen(false);
                    }}
                  >
                    <div className="flex items-center gap-2 w-full">
                      <span>{page.icon}</span>
                      <span className="flex-1">{page.title}</span>
                      {value.includes(page.id) && (
                        <span className="text-primary">✓</span>
                      )}
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </Command>
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}
