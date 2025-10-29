# ✅ Checklist de Exportação/Importação - Notion Clone

## Antes de Exportar o ZIP:

### 1. Exportar dados do localStorage
- [ ] Abrir Console do navegador (F12)
- [ ] Executar: `console.log(localStorage.getItem('notion-clone-storage'))`
- [ ] Copiar o JSON completo
- [ ] Salvar em arquivo: `notion-data-backup.json`

### 2. Verificar arquivos importantes
- [ ] Confirmar que `.replit` existe
- [ ] Confirmar que `replit.md` existe
- [ ] Verificar `package.json` está completo
- [ ] Verificar `vite.config.ts` tem configuração de porta 5000

### 3. Baixar o projeto
- [ ] Fazer download do ZIP pelo Replit
- [ ] Verificar tamanho do arquivo (deve ter ~10-20MB sem node_modules)
- [ ] Extrair e verificar estrutura de pastas

## Após Importar o ZIP de volta:

### 1. Restaurar dependências
- [ ] Executar: `bun install`
- [ ] Aguardar instalação completa (~2-3 min)

### 2. Restaurar dados do localStorage
- [ ] Abrir a aplicação no navegador
- [ ] Abrir Console (F12)
- [ ] Executar: `localStorage.setItem('notion-clone-storage', 'SEU_JSON_AQUI')`
- [ ] Atualizar a página (F5)

### 3. Verificar funcionamento
- [ ] Dev server está rodando na porta 5000
- [ ] Suas páginas aparecem no sidebar
- [ ] Seus databases/tabelas aparecem
- [ ] Consegue criar novas páginas
- [ ] Consegue editar conteúdo

### 4. Configuração do Replit (se necessário)
- [ ] Verificar workflow "Dev Server" existe
- [ ] Verificar porta 5000 está configurada
- [ ] Verificar deployment está configurado

## 🛡️ Proteção Extra (Opcional):

### Migrar para banco de dados PostgreSQL:
- Dados ficam no servidor Replit
- Não precisa backup manual
- Sobrevive a downloads/uploads automaticamente

Quer que eu implemente isso? Basta pedir!
