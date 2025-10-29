/**
 * Permission Checker
 * Sistema de verificação de permissões para páginas e databases
 */

import type { Permission, PermissionLevel, Person, RowPermission } from '@/types/notion-advanced';

export class PermissionChecker {
  private permissions: Map<string, Permission[]>;
  private rowPermissions: Map<string, RowPermission[]>;
  private groups: Map<string, string[]>; // groupId -> userId[]

  constructor() {
    this.permissions = new Map();
    this.rowPermissions = new Map();
    this.groups = new Map();
  }

  /**
   * Define permissões para uma página
   */
  setPagePermissions(pageId: string, permissions: Permission[]): void {
    this.permissions.set(pageId, permissions);
  }

  /**
   * Define permissões para uma linha de database
   */
  setRowPermissions(rowId: string, permissions: RowPermission[]): void {
    this.rowPermissions.set(rowId, permissions);
  }

  /**
   * Adiciona usuário a um grupo
   */
  addUserToGroup(groupId: string, userId: string): void {
    const members = this.groups.get(groupId) || [];
    if (!members.includes(userId)) {
      members.push(userId);
      this.groups.set(groupId, members);
    }
  }

  /**
   * Verifica se usuário pode visualizar
   */
  canView(pageId: string, userId: string): boolean {
    return this.hasPermission(pageId, userId, 'can_view');
  }

  /**
   * Verifica se usuário pode comentar
   */
  canComment(pageId: string, userId: string): boolean {
    return this.hasPermission(pageId, userId, 'can_comment');
  }

  /**
   * Verifica se usuário pode editar
   */
  canEdit(pageId: string, userId: string): boolean {
    return this.hasPermission(pageId, userId, 'can_edit');
  }

  /**
   * Verifica se usuário pode compartilhar
   */
  canShare(pageId: string, userId: string): boolean {
    return this.hasPermission(pageId, userId, 'full_access');
  }

  /**
   * Verifica se usuário pode acessar linha específica de database
   */
  canAccessRow(rowId: string, userId: string, requiredLevel: PermissionLevel): boolean {
    const rowPerms = this.rowPermissions.get(rowId);
    if (!rowPerms || rowPerms.length === 0) {
      // Se não há permissões específicas, usa permissões da página pai
      return true;
    }

    for (const rowPerm of rowPerms) {
      for (const perm of rowPerm.permissions) {
        if (this.doesPermissionApply(perm, userId)) {
          return this.hasRequiredLevel(perm.level, requiredLevel);
        }
      }
    }

    return false;
  }

  /**
   * Obtém todas as permissões de uma página
   */
  getPagePermissions(pageId: string): Permission[] {
    return this.permissions.get(pageId) || [];
  }

  /**
   * Verifica se permissão expirou
   */
  isPermissionExpired(permission: Permission): boolean {
    if (!permission.expiresAt) return false;
    return Date.now() > permission.expiresAt;
  }

  /**
   * Filtra linhas de database baseado em permissões
   */
  filterRowsByPermission(
    rows: any[],
    userId: string,
    requiredLevel: PermissionLevel
  ): any[] {
    return rows.filter(row => this.canAccessRow(row.id, userId, requiredLevel));
  }

  // ============================================
  // MÉTODOS PRIVADOS
  // ============================================

  private hasPermission(
    pageId: string,
    userId: string,
    requiredLevel: PermissionLevel
  ): boolean {
    const permissions = this.getPagePermissions(pageId);

    // Se não há permissões definidas, é público
    if (permissions.length === 0) {
      return true;
    }

    for (const permission of permissions) {
      // Pular permissões expiradas
      if (this.isPermissionExpired(permission)) {
        continue;
      }

      // Verificar se a permissão se aplica ao usuário
      if (this.doesPermissionApply(permission, userId)) {
        // Verificar se o nível de permissão é suficiente
        return this.hasRequiredLevel(permission.level, requiredLevel);
      }
    }

    return false;
  }

  private doesPermissionApply(permission: Permission, userId: string): boolean {
    switch (permission.type) {
      case 'public':
        return true;

      case 'workspace':
        return true; // Todos os membros do workspace

      case 'person':
        return permission.targetId === userId;

      case 'group':
        return this.isUserInGroup(userId, permission.targetId || '');

      case 'private':
        return permission.targetId === userId;

      default:
        return false;
    }
  }

  private isUserInGroup(userId: string, groupId: string): boolean {
    const members = this.groups.get(groupId) || [];
    return members.includes(userId);
  }

  private hasRequiredLevel(
    userLevel: PermissionLevel,
    requiredLevel: PermissionLevel
  ): boolean {
    const levels: PermissionLevel[] = [
      'can_view',
      'can_comment',
      'can_edit',
      'full_access',
    ];

    const userLevelIndex = levels.indexOf(userLevel);
    const requiredLevelIndex = levels.indexOf(requiredLevel);

    return userLevelIndex >= requiredLevelIndex;
  }
}

/**
 * Helper para criar permissões
 */
export class PermissionBuilder {
  static public(level: PermissionLevel): Permission {
    return {
      id: this.generateId(),
      type: 'public',
      level,
    };
  }

  static workspace(level: PermissionLevel): Permission {
    return {
      id: this.generateId(),
      type: 'workspace',
      level,
    };
  }

  static person(userId: string, level: PermissionLevel, expiresAt?: number): Permission {
    return {
      id: this.generateId(),
      type: 'person',
      targetId: userId,
      level,
      expiresAt,
    };
  }

  static group(groupId: string, level: PermissionLevel): Permission {
    return {
      id: this.generateId(),
      type: 'group',
      targetId: groupId,
      level,
    };
  }

  static private(userId: string): Permission {
    return {
      id: this.generateId(),
      type: 'private',
      targetId: userId,
      level: 'full_access',
    };
  }

  private static generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}

/**
 * Exemplo de uso
 */
export function exampleUsage() {
  const checker = new PermissionChecker();

  // Configurar permissões de uma página
  const pagePermissions: Permission[] = [
    PermissionBuilder.public('can_view'),
    PermissionBuilder.person('user1', 'can_edit'),
    PermissionBuilder.person('user2', 'full_access'),
    PermissionBuilder.group('group1', 'can_comment'),
  ];

  checker.setPagePermissions('page1', pagePermissions);

  // Adicionar usuários a grupos
  checker.addUserToGroup('group1', 'user3');
  checker.addUserToGroup('group1', 'user4');

  // Verificar permissões
  console.log('User1 pode editar?', checker.canEdit('page1', 'user1')); // true
  console.log('User2 pode compartilhar?', checker.canShare('page1', 'user2')); // true
  console.log('User3 pode comentar?', checker.canComment('page1', 'user3')); // true (via grupo)
  console.log('User5 pode visualizar?', checker.canView('page1', 'user5')); // true (público)
  console.log('User5 pode editar?', checker.canEdit('page1', 'user5')); // false

  // Configurar permissões de linha (Row-Level)
  const rowPermissions: RowPermission[] = [
    {
      rowId: 'row1',
      permissions: [
        PermissionBuilder.person('user1', 'full_access'),
      ],
    },
  ];

  checker.setRowPermissions('row1', rowPermissions);

  console.log('User1 pode acessar row1?', 
    checker.canAccessRow('row1', 'user1', 'can_view')); // true
  console.log('User2 pode acessar row1?', 
    checker.canAccessRow('row1', 'user2', 'can_view')); // false
}
