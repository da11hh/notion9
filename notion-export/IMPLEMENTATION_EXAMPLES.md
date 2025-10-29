# 🎯 Exemplos Práticos de Implementação

Este documento contém exemplos práticos e casos de uso reais para as funcionalidades implementadas.

---

## 📋 CASO 1: Sistema de Gerenciamento de Projetos

### Estrutura de Databases

```typescript
// Database: Projetos
const projectsDatabase = {
  id: 'projects-db',
  title: 'Projetos',
  fields: [
    { id: 'name', name: 'Nome', type: 'text' },
    { id: 'status', name: 'Status', type: 'status', statusConfig: {
      groups: [
        { id: 'g1', name: 'Não Iniciado', color: 'gray', options: ['Planejamento', 'Aguardando'] },
        { id: 'g2', name: 'Em Andamento', color: 'blue', options: ['Desenvolvimento', 'Revisão'] },
        { id: 'g3', name: 'Concluído', color: 'green', options: ['Finalizado', 'Arquivado'] }
      ]
    }},
    { id: 'owner', name: 'Responsável', type: 'person' },
    { id: 'deadline', name: 'Prazo', type: 'date' },
    
    // Relation: Tarefas do projeto
    { id: 'tasks', name: 'Tarefas', type: 'relation', relationConfig: {
      targetDatabaseId: 'tasks-db',
      relationName: 'Projeto',
      limitToSingle: false
    }},
    
    // Rollup: Total de tarefas
    { id: 'total_tasks', name: 'Total de Tarefas', type: 'rollup', rollupConfig: {
      relationPropertyId: 'tasks',
      targetPropertyId: 'id',
      calculation: 'count_all'
    }},
    
    // Rollup: Tarefas concluídas
    { id: 'done_tasks', name: 'Tarefas Concluídas', type: 'rollup', rollupConfig: {
      relationPropertyId: 'tasks',
      targetPropertyId: 'status',
      calculation: 'count_values' // Conta apenas onde status = "Concluído"
    }},
    
    // Formula: Progresso (%)
    { id: 'progress', name: 'Progresso', type: 'formula', formulaConfig: {
      expression: 'if(prop("total_tasks") > 0, round(prop("done_tasks") / prop("total_tasks") * 100), 0)',
      returnType: 'number'
    }},
    
    // Formula: Status visual
    { id: 'visual_status', name: 'Status Visual', type: 'formula', formulaConfig: {
      expression: `
        if(prop("status") == "Finalizado", "✅ Completo",
          if(dateBetween(now(), prop("deadline"), "days") < 0, "🔴 Atrasado",
            if(dateBetween(now(), prop("deadline"), "days") < 7, "🟡 Urgente",
              "🟢 No Prazo"
            )
          )
        )
      `,
      returnType: 'text'
    }}
  ]
};

// Database: Tarefas
const tasksDatabase = {
  id: 'tasks-db',
  title: 'Tarefas',
  fields: [
    { id: 'title', name: 'Título', type: 'text' },
    { id: 'status', name: 'Status', type: 'select', options: ['A Fazer', 'Em Progresso', 'Concluído'] },
    { id: 'priority', name: 'Prioridade', type: 'select', options: ['Baixa', 'Média', 'Alta', 'Crítica'] },
    { id: 'assignee', name: 'Responsável', type: 'person' },
    { id: 'due_date', name: 'Data de Entrega', type: 'date' },
    
    // Relation: Projeto (criada automaticamente pela relation de Projetos)
    { id: 'project', name: 'Projeto', type: 'relation', relationConfig: {
      targetDatabaseId: 'projects-db',
      relationName: 'Tarefas',
      limitToSingle: true
    }},
    
    // Rollup: Status do projeto
    { id: 'project_status', name: 'Status do Projeto', type: 'rollup', rollupConfig: {
      relationPropertyId: 'project',
      targetPropertyId: 'status',
      calculation: 'show_original'
    }},
    
    // Formula: Dias restantes
    { id: 'days_left', name: 'Dias Restantes', type: 'formula', formulaConfig: {
      expression: 'dateBetween(now(), prop("due_date"), "days")',
      returnType: 'number'
    }}
  ]
};
```

### Automação: Auto-atribuir quando status muda

```typescript
const autoAssignAutomation: Automation = {
  id: 'auto1',
  name: 'Auto-atribuir ao iniciar tarefa',
  enabled: true,
  trigger: 'property_changed',
  triggerConfig: {
    propertyIds: ['status']
  },
  conditions: [{
    propertyId: 'status',
    operator: 'equals',
    value: 'Em Progresso'
  }, {
    propertyId: 'assignee',
    operator: 'is_empty',
    value: null
  }],
  actions: [{
    type: 'set_property',
    targetPropertyId: 'assignee',
    value: '${current_user}'
  }],
  createdBy: { id: 'user1', name: 'Admin' },
  createdAt: Date.now(),
  runCount: 0
};
```

### Permissões: Acesso por projeto

```typescript
// Projeto 1: Público para visualização, apenas equipe pode editar
const project1Permissions = [
  PermissionBuilder.workspace('can_view'),
  PermissionBuilder.group('team-alpha', 'can_edit'),
  PermissionBuilder.person('manager1', 'full_access')
];

checker.setPagePermissions('project1-page', project1Permissions);

// Row-Level: Tarefas visíveis apenas para o responsável
const taskRowPermissions: RowPermission[] = tasks.map(task => ({
  rowId: task.id,
  permissions: [
    PermissionBuilder.person(task.assigneeId, 'can_edit'),
    PermissionBuilder.person(task.projectOwnerId, 'full_access')
  ]
}));

taskRowPermissions.forEach(rowPerm => {
  checker.setRowPermissions(rowPerm.rowId, [rowPerm]);
});
```

---

## 📊 CASO 2: CRM com Pipeline de Vendas

### Database com Tabbed Layout

```typescript
// Database: Clientes
const clientsDatabase = {
  id: 'clients-db',
  title: 'Clientes',
  fields: [
    { id: 'company', name: 'Empresa', type: 'text' },
    { id: 'contact', name: 'Contato', type: 'person' },
    { id: 'email', name: 'Email', type: 'email' },
    { id: 'phone', name: 'Telefone', type: 'phone' },
    { id: 'stage', name: 'Estágio', type: 'status', statusConfig: {
      groups: [
        { id: 'g1', name: 'Prospecção', color: 'gray', options: ['Lead', 'Contato Inicial'] },
        { id: 'g2', name: 'Negociação', color: 'blue', options: ['Proposta', 'Negociação'] },
        { id: 'g3', name: 'Fechamento', color: 'green', options: ['Ganho', 'Perdido'] }
      ]
    }},
    
    // Relations
    { id: 'deals', name: 'Negócios', type: 'relation', relationConfig: {
      targetDatabaseId: 'deals-db',
      relationName: 'Cliente',
      limitToSingle: false
    }},
    { id: 'interactions', name: 'Interações', type: 'relation', relationConfig: {
      targetDatabaseId: 'interactions-db',
      relationName: 'Cliente',
      limitToSingle: false
    }},
    
    // Rollups
    { id: 'total_revenue', name: 'Receita Total', type: 'rollup', rollupConfig: {
      relationPropertyId: 'deals',
      targetPropertyId: 'value',
      calculation: 'sum'
    }},
    { id: 'last_interaction', name: 'Última Interação', type: 'rollup', rollupConfig: {
      relationPropertyId: 'interactions',
      targetPropertyId: 'date',
      calculation: 'latest_date'
    }}
  ]
};

// Page Layout com Tabs
const clientPageLayout: PageLayout = {
  type: 'tabbed',
  pinnedProperties: ['company', 'contact', 'stage', 'total_revenue'],
  tabs: [
    {
      id: 'content',
      name: 'Informações',
      icon: '📋'
    },
    {
      id: 'deals',
      name: 'Negócios',
      icon: '💰',
      relationPropertyId: 'deals',
      viewType: 'board',
      filters: [
        // Filtro automático para mostrar apenas negócios deste cliente
      ],
      sorts: [
        { fieldId: 'created_time', direction: 'descending' }
      ]
    },
    {
      id: 'interactions',
      name: 'Histórico',
      icon: '💬',
      relationPropertyId: 'interactions',
      viewType: 'timeline',
      filters: [],
      sorts: [
        { fieldId: 'date', direction: 'descending' }
      ]
    },
    {
      id: 'analytics',
      name: 'Analytics',
      icon: '📊',
      relationPropertyId: 'deals',
      viewType: 'chart'
    }
  ],
  showBacklinks: 'hover',
  showComments: 'default'
};
```

### Form View para Captação de Leads

```typescript
const leadFormConfig: FormViewConfig = {
  enabled: true,
  publicUrl: 'https://yournotion.com/forms/lead-capture-xyz',
  title: 'Fale Conosco',
  description: 'Preencha o formulário e entraremos em contato em breve!',
  fields: [
    {
      propertyId: 'company',
      required: true,
      helpText: 'Nome da sua empresa',
      placeholder: 'Ex: Acme Corp'
    },
    {
      propertyId: 'email',
      required: true,
      helpText: 'Email para contato',
      placeholder: 'seuemail@empresa.com'
    },
    {
      propertyId: 'phone',
      required: false,
      helpText: 'Telefone (opcional)',
      placeholder: '(11) 99999-9999'
    },
    {
      propertyId: 'interest',
      required: true,
      helpText: 'Qual produto te interessa?',
    },
    {
      propertyId: 'company_size',
      required: false
    },
    {
      propertyId: 'budget',
      required: false
    }
  ],
  conditionalLogic: [
    {
      // Se selecionou produto Enterprise, mostrar campo de orçamento
      ifPropertyId: 'interest',
      condition: 'equals',
      value: 'Enterprise',
      thenShowPropertyIds: ['company_size', 'budget']
    }
  ],
  submitButtonText: 'Enviar',
  successMessage: 'Obrigado! Entraremos em contato em breve.',
  allowMultiple: true,
  requireLogin: false
};
```

---

## 🎓 CASO 3: Sistema de Gerenciamento Acadêmico

### Database: Alunos com Relacionamentos Complexos

```typescript
// Database: Alunos
const studentsDatabase = {
  id: 'students-db',
  fields: [
    { id: 'name', name: 'Nome', type: 'text' },
    { id: 'email', name: 'Email', type: 'email' },
    { id: 'enrollment', name: 'Matrícula', type: 'text' },
    
    // Relations
    { id: 'courses', name: 'Cursos', type: 'relation', relationConfig: {
      targetDatabaseId: 'courses-db',
      relationName: 'Alunos',
      limitToSingle: false
    }},
    { id: 'assignments', name: 'Tarefas', type: 'relation', relationConfig: {
      targetDatabaseId: 'assignments-db',
      relationName: 'Aluno',
      limitToSingle: false
    }},
    { id: 'grades', name: 'Notas', type: 'relation', relationConfig: {
      targetDatabaseId: 'grades-db',
      relationName: 'Aluno',
      limitToSingle: false
    }},
    
    // Rollups
    { id: 'total_courses', name: 'Total de Cursos', type: 'rollup', rollupConfig: {
      relationPropertyId: 'courses',
      targetPropertyId: 'id',
      calculation: 'count_all'
    }},
    { id: 'avg_grade', name: 'Média Geral', type: 'rollup', rollupConfig: {
      relationPropertyId: 'grades',
      targetPropertyId: 'score',
      calculation: 'average'
    }},
    { id: 'pending_assignments', name: 'Tarefas Pendentes', type: 'rollup', rollupConfig: {
      relationPropertyId: 'assignments',
      targetPropertyId: 'status',
      calculation: 'count_values' // Conta onde status != "Entregue"
    }},
    
    // Formulas
    { id: 'status', name: 'Status', type: 'formula', formulaConfig: {
      expression: `
        if(prop("avg_grade") >= 7, "✅ Aprovado",
          if(prop("avg_grade") >= 5, "⚠️ Recuperação",
            "❌ Reprovado"
          )
        )
      `,
      returnType: 'text'
    }},
    { id: 'performance', name: 'Desempenho', type: 'formula', formulaConfig: {
      expression: `
        concat(
          round(prop("avg_grade"), 1),
          " - ",
          if(prop("pending_assignments") > 0,
            concat(prop("pending_assignments"), " tarefas pendentes"),
            "Em dia"
          )
        )
      `,
      returnType: 'text'
    }}
  ]
};
```

### Automação: Notificar sobre deadline

```typescript
const deadlineNotificationAutomation: Automation = {
  id: 'auto-deadline',
  name: 'Notificar 3 dias antes do prazo',
  enabled: true,
  trigger: 'time_based',
  triggerConfig: {
    schedule: '0 9 * * *' // Todo dia às 9h
  },
  conditions: [{
    propertyId: 'due_date',
    operator: 'is_within',
    value: '3 days'
  }, {
    propertyId: 'status',
    operator: 'not_equals',
    value: 'Entregue'
  }],
  actions: [{
    type: 'send_notification',
    notificationMessage: '⚠️ Prazo em ${days_until_due} dias: ${title}'
  }],
  createdBy: { id: 'system', name: 'Sistema' },
  createdAt: Date.now(),
  runCount: 0
};
```

---

## 💡 CASO 4: Sistema de Tickets/Suporte

### Database com Automações Avançadas

```typescript
const ticketsDatabase = {
  id: 'tickets-db',
  fields: [
    { id: 'title', name: 'Título', type: 'text' },
    { id: 'description', name: 'Descrição', type: 'text' },
    { id: 'status', name: 'Status', type: 'status', statusConfig: {
      groups: [
        { id: 'g1', name: 'Aberto', color: 'red', options: ['Novo', 'Aguardando'] },
        { id: 'g2', name: 'Em Atendimento', color: 'blue', options: ['Em Análise', 'Em Progresso'] },
        { id: 'g3', name: 'Fechado', color: 'green', options: ['Resolvido', 'Cancelado'] }
      ]
    }},
    { id: 'priority', name: 'Prioridade', type: 'select', options: ['Baixa', 'Normal', 'Alta', 'Crítica'] },
    { id: 'assignee', name: 'Atribuído a', type: 'person' },
    { id: 'requester', name: 'Solicitante', type: 'person' },
    { id: 'created_time', name: 'Criado em', type: 'created_time' },
    { id: 'resolved_time', name: 'Resolvido em', type: 'date' },
    
    // Formula: SLA (tempo de resolução)
    { id: 'sla_hours', name: 'SLA (horas)', type: 'formula', formulaConfig: {
      expression: `
        if(empty(prop("resolved_time")),
          dateBetween(prop("created_time"), now(), "hours"),
          dateBetween(prop("created_time"), prop("resolved_time"), "hours")
        )
      `,
      returnType: 'number'
    }},
    
    // Formula: SLA Status
    { id: 'sla_status', name: 'Status SLA', type: 'formula', formulaConfig: {
      expression: `
        let maxHours = if(prop("priority") == "Crítica", 2,
                       if(prop("priority") == "Alta", 8,
                       if(prop("priority") == "Normal", 24, 48)))
        
        if(prop("sla_hours") > maxHours, "🔴 Violado",
          if(prop("sla_hours") > maxHours * 0.8, "🟡 Alerta",
            "🟢 OK"
          )
        )
      `,
      returnType: 'text'
    }}
  ]
};
```

### Múltiplas Automações

```typescript
// 1. Auto-atribuir tickets novos para o próximo agente disponível
const autoAssignTicket: Automation = {
  id: 'auto-assign-ticket',
  name: 'Auto-atribuir novos tickets',
  enabled: true,
  trigger: 'page_added',
  conditions: [{
    propertyId: 'status',
    operator: 'equals',
    value: 'Novo'
  }],
  actions: [{
    type: 'set_property',
    targetPropertyId: 'assignee',
    value: '${next_available_agent}'
  }, {
    type: 'send_notification',
    notificationMessage: 'Novo ticket atribuído: ${title}'
  }],
  createdBy: { id: 'admin', name: 'Admin' },
  createdAt: Date.now(),
  runCount: 0
};

// 2. Escalar tickets críticos não atendidos
const escalateCriticalTickets: Automation = {
  id: 'escalate-critical',
  name: 'Escalar tickets críticos',
  enabled: true,
  trigger: 'time_based',
  triggerConfig: {
    schedule: '*/30 * * * *' // A cada 30 minutos
  },
  conditions: [{
    propertyId: 'priority',
    operator: 'equals',
    value: 'Crítica'
  }, {
    propertyId: 'status',
    operator: 'equals',
    value: 'Novo'
  }, {
    propertyId: 'sla_hours',
    operator: 'greater_than',
    value: 1
  }],
  actions: [{
    type: 'set_property',
    targetPropertyId: 'assignee',
    value: '${manager_id}'
  }, {
    type: 'send_notification',
    notificationMessage: '🚨 Ticket crítico escalado: ${title}'
  }],
  createdBy: { id: 'admin', name: 'Admin' },
  createdAt: Date.now(),
  runCount: 0
};

// 3. Auto-resolver quando status muda para Resolvido
const autoResolveTicket: Automation = {
  id: 'auto-resolve',
  name: 'Marcar data de resolução',
  enabled: true,
  trigger: 'property_changed',
  triggerConfig: {
    propertyIds: ['status']
  },
  conditions: [{
    propertyId: 'status',
    operator: 'equals',
    value: 'Resolvido'
  }],
  actions: [{
    type: 'set_property',
    targetPropertyId: 'resolved_time',
    value: '${now}'
  }],
  createdBy: { id: 'admin', name: 'Admin' },
  createdAt: Date.now(),
  runCount: 0
};
```

---

## 🎨 CASO 5: Portfolio/Design Agency

### Database de Projetos com Gallery View

```typescript
const portfolioDatabase = {
  id: 'portfolio-db',
  fields: [
    { id: 'title', name: 'Título', type: 'text' },
    { id: 'client', name: 'Cliente', type: 'text' },
    { id: 'category', name: 'Categoria', type: 'multi-select', 
      options: ['Branding', 'Web Design', 'UI/UX', 'Motion', 'Ilustração'] },
    { id: 'cover', name: 'Capa', type: 'files' },
    { id: 'date', name: 'Data', type: 'date' },
    { id: 'featured', name: 'Destaque', type: 'checkbox' },
    { id: 'published', name: 'Publicado', type: 'checkbox' },
    
    // Relations
    { id: 'team', name: 'Equipe', type: 'relation', relationConfig: {
      targetDatabaseId: 'team-db',
      relationName: 'Projetos',
      limitToSingle: false
    }},
    
    // Rollup: Membros da equipe
    { id: 'team_count', name: 'Tamanho da Equipe', type: 'rollup', rollupConfig: {
      relationPropertyId: 'team',
      targetPropertyId: 'id',
      calculation: 'count_all'
    }},
    
    // Formula: Badge
    { id: 'badge', name: 'Badge', type: 'formula', formulaConfig: {
      expression: `
        if(prop("featured"), "⭐ Destaque",
          if(prop("published"), "✓ Publicado",
            "📝 Rascunho"
          )
        )
      `,
      returnType: 'text'
    }}
  ],
  view: 'gallery'
};
```

---

## 📝 CONCLUSÃO

Estes exemplos demonstram:

✅ **Casos de uso reais** para todas as funcionalidades  
✅ **Integração entre features** (Relations + Rollups + Formulas)  
✅ **Automações práticas** para workflows comuns  
✅ **Permissões contextuais** por tipo de projeto  
✅ **Layouts otimizados** para diferentes necessidades  

Use-os como base para implementar suas próprias soluções!
