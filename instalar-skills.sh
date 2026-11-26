#!/usr/bin/env bash
# Véu & Aliança — instala de uma vez as skills e plugins do Claude Code para este projeto.
# Uso (na raiz do projeto, no terminal do VS Code):
#   bash instalar-skills.sh
# Requer: Claude Code instalado (comando `claude`) e Node.js (para `npx`).
set -e

echo "== Catálogos =="
claude plugin marketplace add anthropics/claude-plugins-official || true
claude plugin marketplace add anthropics/skills || true

echo "== Front-end =="
# frontend-design, webapp-testing (Playwright) e mcp-builder
claude plugin install example-skills@anthropic-agent-skills --scope project
# Regras de desempenho React/Next.js da Vercel (a skill "nextjs" já não existe)
npx -y skills add vercel-labs/vercel-plugin --skill react-best-practices -a claude-code

echo "== Back-end =="
# Supabase: MCP + skills (base de dados, RLS, Auth, Storage, migrações)
claude plugin install supabase@claude-plugins-official --scope project
# Segurança (login, pagamentos, dados dos convidados)
claude plugin install security-guidance@claude-plugins-official --scope project

echo "== Qualidade e Git =="
claude plugin install code-review@claude-plugins-official --scope project
claude plugin install commit-commands@claude-plugins-official --scope project

echo ""
echo "Feito. No Claude Code, escreve /reload-plugins e depois /plugin list para confirmar."
