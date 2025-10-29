/**
 * Tipos Avançados para Notion Clone
 * Baseado na análise completa do Notion (Outubro 2025)
 */

// ============================================
// PROPRIEDADES AVANÇADAS DE DATABASE
// ============================================

export type AdvancedDatabaseFieldType =
  | 'text'
  | 'number'
  | 'select'
  | 'multi-select'
  | 'status' // Novo: Select com grupos de estados
  | 'date'
  | 'checkbox'
  | 'url'
  | 'email'
  | 'phone'
  | 'person' // Novo: Referência a membros do workspace
  | 'files' // Novo: Upload múltiplo de arquivos
  | 'relation' // Novo: Relação entre databases
  | 'rollup' // Novo: Agregação de dados relacionados
  | 'formula' // Novo: Cálculos automáticos
  | 'created_time' // Novo: Metadata automática
  | 'created_by' // Novo: Metadata automática
  | 'last_edited_time' // Novo: Metadata automática
  | 'last_edited_by'; // Novo: Metadata automática

// Status Property (Select com grupos)
export interface StatusGroup {
  id: string;
  name: string;
  color: string;
  options: string[];
}

export interface StatusFieldConfig {
  groups: StatusGroup[];
}

// Person Property
export interface Person {
  id: string;
  name: string;
  email?: string;
  avatar?: string;
}

// Files Property
export interface FileAttachment {
  id: string;
  name: string;
  url: string;
  type: string;
  size: number;
  uploadedAt: number;
}

// Relation Property
export interface RelationFieldConfig {
  targetDatabaseId: string;
  relationName: string;
  mirrorPropertyId?: string;
  limitToSingle?: boolean;
  syncProperty?: boolean;
}

// Rollup Property
export type RollupCalculation =
  | 'show_original'
  | 'count_all'
  | 'count_values'
  | 'count_unique_values'
  | 'count_empty'
  | 'percent_empty'
  | 'percent_not_empty'
  | 'sum'
  | 'average'
  | 'median'
  | 'min'
  | 'max'
  | 'range'
  | 'earliest_date'
  | 'latest_date'
  | 'date_range';

export interface RollupFieldConfig {
  relationPropertyId: string;
  targetPropertyId: string;
  calculation: RollupCalculation;
}

// Formula Property
export interface FormulaFieldConfig {
  expression: string;
  returnType: 'text' | 'number' | 'boolean' | 'date';
}

// ============================================
// PROPRIEDADES DE DATABASE EXPANDIDAS
// ============================================

export interface AdvancedDatabaseField {
  id: string;
  name: string;
  type: AdvancedDatabaseFieldType;
  options?: string[];
  
  // Configurações específicas por tipo
  statusConfig?: StatusFieldConfig;
  relationConfig?: RelationFieldConfig;
  rollupConfig?: RollupFieldConfig;
  formulaConfig?: FormulaFieldConfig;
  
  // Metadata
  description?: string;
  required?: boolean;
  hidden?: boolean;
}

// ============================================
// VISUALIZAÇÕES AVANÇADAS
// ============================================

export type AdvancedDatabaseViewType =
  | 'table'
  | 'board'
  | 'gallery'
  | 'calendar'
  | 'list'
  | 'timeline'
  | 'chart'
  | 'feed'
  | 'map'
  | 'form';

// Chart View Configurations
export type ChartType = 'bar' | 'line' | 'pie' | 'donut' | 'area' | 'scatter';

export interface ChartViewConfig {
  chartType: ChartType;
  groupBy: string;
  calculate: 'sum' | 'average' | 'median' | 'count' | 'min' | 'max';
  property: string;
  showDataLabels?: boolean;
  showGridLines?: boolean;
  smoothLine?: boolean;
  cumulative?: boolean;
  omitZeroValues?: boolean;
  colorPalette?: string;
}

// Form View Configurations
export interface FormFieldConfig {
  propertyId: string;
  required: boolean;
  helpText?: string;
  placeholder?: string;
  defaultValue?: any;
}

export interface ConditionalLogic {
  ifPropertyId: string;
  condition: 'equals' | 'not_equals' | 'contains';
  value: any;
  thenShowPropertyIds: string[];
}

export interface FormViewConfig {
  enabled: boolean;
  publicUrl?: string;
  title?: string;
  description?: string;
  fields: FormFieldConfig[];
  conditionalLogic?: ConditionalLogic[];
  submitButtonText?: string;
  successMessage?: string;
  redirectUrl?: string;
  closeDate?: number;
  submissionLimit?: number;
  allowMultiple?: boolean;
  requireLogin?: boolean;
}

// Feed View Configuration
export interface FeedViewConfig {
  showComments: boolean;
  showActivity: boolean;
  allowReactions: boolean;
}

// ============================================
// FILTROS E ORDENAÇÃO AVANÇADOS
// ============================================

export type AdvancedFilterOperator =
  // Texto
  | 'is'
  | 'is_not'
  | 'contains'
  | 'does_not_contain'
  | 'starts_with'
  | 'ends_with'
  // Números
  | 'equals'
  | 'not_equals'
  | 'greater_than'
  | 'greater_than_or_equal'
  | 'less_than'
  | 'less_than_or_equal'
  // Datas
  | 'is_before'
  | 'is_after'
  | 'is_on_or_before'
  | 'is_on_or_after'
  | 'is_within'
  | 'is_relative'
  // Checkbox
  | 'is_checked'
  | 'is_not_checked'
  // Geral
  | 'is_empty'
  | 'is_not_empty';

export type RelativeDateOption =
  | 'today'
  | 'tomorrow'
  | 'yesterday'
  | 'past_week'
  | 'next_week'
  | 'past_month'
  | 'next_month';

export interface AdvancedFilter {
  id: string;
  propertyId: string;
  operator: AdvancedFilterOperator;
  value?: any;
  relativeDate?: RelativeDateOption;
  logicOperator?: 'and' | 'or';
  nestedFilters?: AdvancedFilter[];
}

// ============================================
// PERMISSÕES E ACESSO
// ============================================

export type PermissionLevel =
  | 'full_access' // Pode editar e compartilhar
  | 'can_edit' // Pode editar mas não compartilhar
  | 'can_comment' // Pode comentar
  | 'can_view'; // Apenas visualizar

export type ShareType = 'workspace' | 'person' | 'group' | 'public' | 'private';

export interface Permission {
  id: string;
  type: ShareType;
  targetId?: string; // ID do usuário ou grupo (null para workspace/public)
  level: PermissionLevel;
  allowDuplication?: boolean;
  expiresAt?: number;
}

// Row-Level Permissions (Enterprise)
export interface RowPermission {
  rowId: string;
  permissions: Permission[];
}

// ============================================
// COMENTÁRIOS E DISCUSSÕES
// ============================================

export interface Comment {
  id: string;
  text: string;
  richText?: any[];
  author: Person;
  createdAt: number;
  updatedAt?: number;
  resolved: boolean;
  resolvedBy?: Person;
  resolvedAt?: number;
  replies?: Comment[];
  reactions?: Reaction[];
  blockId?: string; // Comentário em bloco específico
  propertyId?: string; // Comentário em propriedade de database
}

export interface Reaction {
  id: string;
  emoji: string;
  users: Person[];
  count: number;
}

// ============================================
// AUTOMAÇÕES
// ============================================

export type AutomationTrigger =
  | 'page_added' // Quando página é criada
  | 'page_edited' // Quando página é editada
  | 'property_changed' // Quando propriedade específica muda
  | 'time_based'; // Cronograma

export type AutomationAction =
  | 'set_property' // Define valor de propriedade
  | 'send_notification' // Envia notificação
  | 'create_page' // Cria nova página
  | 'duplicate_page' // Duplica página
  | 'archive_page'; // Arquiva página

export interface AutomationCondition {
  propertyId: string;
  operator: AdvancedFilterOperator;
  value: any;
}

export interface AutomationActionConfig {
  type: AutomationAction;
  targetPropertyId?: string;
  value?: any;
  templateId?: string;
  notificationMessage?: string;
}

export interface Automation {
  id: string;
  name: string;
  enabled: boolean;
  trigger: AutomationTrigger;
  triggerConfig?: {
    propertyIds?: string[];
    schedule?: string; // Cron expression
  };
  conditions?: AutomationCondition[];
  actions: AutomationActionConfig[];
  createdBy: Person;
  createdAt: number;
  lastRun?: number;
  runCount: number;
}

// ============================================
// TEMPLATES E BOTÕES
// ============================================

export interface TemplateButton {
  id: string;
  label: string;
  icon?: string;
  color?: string;
  templateBlocks: any[]; // Blocos a serem instanciados
  createInDatabase?: string; // ID do database para criar entrada
}

// ============================================
// LAYOUTS AVANÇADOS
// ============================================

export type LayoutType = 'simple' | 'tabbed';

export interface PropertySection {
  id: string;
  name: string;
  propertyIds: string[];
  collapsed?: boolean;
}

export interface TabConfig {
  id: string;
  name: string;
  icon?: string;
  relationPropertyId: string;
  viewType: AdvancedDatabaseViewType;
  filters?: AdvancedFilter[];
  sorts?: any[];
}

export interface PageLayout {
  type: LayoutType;
  pinnedProperties?: string[]; // Até 4 propriedades no cabeçalho
  propertySections?: PropertySection[];
  hiddenProperties?: string[];
  tabs?: TabConfig[]; // Para tabbed layout
  showBacklinks?: 'always' | 'hover' | 'off';
  showComments?: 'default' | 'minimal' | 'hidden';
}

// ============================================
// TEAMSPACES E WIKIS
// ============================================

export interface Teamspace {
  id: string;
  name: string;
  icon?: string;
  description?: string;
  members: Person[];
  defaultPermission: PermissionLevel;
  pages: string[]; // IDs das páginas
  createdAt: number;
}

export interface Wiki {
  id: string;
  title: string;
  icon?: string;
  cover?: string;
  verified: boolean;
  verifiedBy?: Person;
  verifiedAt?: number;
  verificationExpires?: number;
  pages: string[];
  database?: any; // Hybrid: freeform + database
}

// ============================================
// WORKSPACE E SETTINGS
// ============================================

export interface WorkspaceSettings {
  name: string;
  icon?: string;
  domain?: string;
  defaultPermission: PermissionLevel;
  allowGuestAccess: boolean;
  enablePublicSharing: boolean;
  enableComments: boolean;
  enableVersionHistory: boolean;
  teamspaces: Teamspace[];
  groups: Group[];
}

export interface Group {
  id: string;
  name: string;
  members: Person[];
  permissions: Permission[];
  createdAt: number;
}

// ============================================
// VERSIONING E HISTÓRICO
// ============================================

export interface Version {
  id: string;
  pageId: string;
  timestamp: number;
  author: Person;
  changes: {
    type: 'block_added' | 'block_deleted' | 'block_updated' | 'property_changed';
    details: any;
  }[];
  snapshot: any; // Snapshot completo da página
}

// ============================================
// EXPORT/IMPORT AVANÇADO
// ============================================

export type ExportFormat = 'markdown' | 'html' | 'pdf' | 'json' | 'csv';

export interface ExportOptions {
  format: ExportFormat;
  includeSubpages: boolean;
  includeDatabases: boolean;
  includeComments: boolean;
  includeFiles: boolean;
  flattenHierarchy?: boolean;
}

export interface ImportOptions {
  format: 'markdown' | 'html' | 'json' | 'csv' | 'notion';
  preserveStructure: boolean;
  createAsSubpages?: boolean;
  parentPageId?: string;
}
