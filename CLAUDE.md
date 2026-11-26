# Véu & Aliança — contexto do projeto

Lê este ficheiro antes de qualquer tarefa. Resume todas as decisões tomadas sobre o negócio, a marca e o produto.

## 1. O negócio

- **Marca:** Véu & Aliança (escreve-se sempre com acento e "&")
- **Domínio:** veuealianca.pt (comprado no Dominios.pt, já registado no DNS.pt)
- **Instagram:** @veuealianca · **Email:** ola@veuealianca.pt
- **O que é:** plataforma portuguesa de convites de casamento digitais. A noiva cria o convite no site, personaliza-o e envia-o aos convidados por link. Os convidados abrem no telemóvel, sem instalar nada.
- **Público principal:** a noiva, que decide e paga. Depois os noivos, a família e as organizadoras de casamentos.
- **Mercado:** Portugal primeiro (português de Portugal); mais tarde Brasil e Angola.
- **Fundador:** Francisco Afonso, programador full-stack.
- **Tom de voz:** elegante, caloroso e próximo, em pt-PT. Trata os noivos por "vocês" ("o vosso convite"). Sem emojis no site.

## 2. Produto — primeira versão (só casamentos)

**Criar o convite (noivos)**
- Escolher um dos 6 modelos da coleção
- Personalizar nomes, data, local, textos, cores, fotografias e música de fundo
- Animação de entrada: o envelope com selo de cera abre-se e a música começa
- Pré-visualização grátis; paga-se só para enviar
- Convite em português e inglês

**O que o convidado vê (sem instalar nada)**
- Link pessoal: "Olá, Maria e João", com o número de lugares reservados
- Entrada: o envelope abre e aparecem os nomes
- Convite com contagem decrescente, programa do dia, mapa (Google Maps e Waze), dress code e alojamento
- Confirmação de presença: sim/não, número de pessoas, menu (carne, peixe, vegetariano), alergias, pedido de música e mensagem para os noivos
- Lista de presentes: presentes reservados (sem repetidos) e contribuições para a lua de mel por MB Way ou IBAN, com quotas (25 €, 50 €, 100 €)
- Agradecimento depois do casamento

**Painel dos noivos**
- Lista de convidados (importada do Excel ou dos contactos)
- Envio por WhatsApp, SMS ou email
- Estatísticas: quem recebeu, abriu, confirmou e quem falta
- Lembretes automáticos para quem não respondeu
- Planta de mesas (arrastar e largar)
- Exportação para Excel e PDF, incluindo listas por fornecedor (catering, quinta)
- Coanfitriões e acesso da equipa (organizadora, quinta), com permissão total ou só de leitura

**Diferenciais face à concorrência**
- Modo "Dia do casamento": no dia, o mesmo link mostra o programa ao minuto, a mesa de cada convidado e avisos em direto
- Check-in por QR code à entrada
- Fotos dos convidados num álbum partilhado por QR
- Livro de mensagens (texto, voz, vídeo)
- Texto do convite escrito com ajuda de IA, em pt-PT
- MB Way e Multibanco integrados
- Modelos com identidade lusófona e africana (Esmeralda & Ouro)

**Versões seguintes:** aniversários, batizados e outros eventos; conta para profissionais (organizadoras, quintas) com marca própria; marketplace de fornecedores; app iOS/Android com Capacitor.

## 3. Planos (proposta; os valores podem mudar)

| Plano | Preço por casamento | Inclui |
|---|---|---|
| Essencial | 29 € | Convite com envelope e música, confirmação de presença, mapa, até 100 convidados |
| Premium (destaque) | 59 € | Tudo do Essencial + convidados ilimitados, presentes com MB Way, planta de mesas, estatísticas |
| Completo | 99 € | Tudo do Premium + modo "Dia do casamento", fotos e check-in por QR, livro de mensagens |
| Profissional | 39 €/mês | Para organizadoras e quintas, vários eventos |

Pagamento único, sem mensalidades (exceto o Profissional). O convite fica online até 12 meses depois do casamento. Os preços vivem num ficheiro de dados, nunca escritos à mão nos componentes.

## 4. Concorrência em Portugal (contexto)

- **Wediweb:** cerca de 68–70 € por casamento; tem modelos, música, mapa, WhatsApp e confirmação de presença; não tem lista de presentes, mesas nem nada para o dia do casamento.
- **About Your Love:** 49–69 €; criação em 5 passos com pré-visualização ao vivo, foto do casal e envelope; save the date a 19 €.
- **planning.wedding:** organização grátis (convidados, confirmação, mesas, orçamento), com design simples.
- **Estúdios de convites à medida:** 90–250 €, lentos e com pouca gestão.
- **A nossa posição:** o convite tão bonito como os melhores estúdios, a gestão tão completa como a planning.wedding, MB Way integrado e experiência no próprio dia.

## 5. Fluxos do sistema

1. **Noivos:** entram no site → escolhem o modelo → personalizam → pré-visualizam → pagam o plano → importam os convidados e enviam → acompanham tudo no painel
2. **Convidado:** recebe o link pessoal → abre o envelope com música → vê o convite, o programa e o mapa → confirma presença → oferece um presente → no dia usa o QR (mesa e fotos) → recebe o agradecimento
3. **Sistema (por trás):** contas e proteção de dados (RGPD) · catálogo de modelos · editor com pré-visualização · pagamentos (cartão, MB Way, Multibanco) · envios e lembretes · álbum e check-in por QR · exportações

## 6. Mapa do site

- `/` Início
- `/modelos` (e `/modelos/[slug]`)
- `/como-funciona`
- `/precos`
- `/exemplos`
- `/criar` (escolher modelo → personalizar → pagar)
- `/entrar` e `/painel` (convidados, mesas, presentes, fotos)
- `/ajuda`, `/contactos`, `/privacidade`, `/termos`
- `/c/[codigo]`: o convite que o convidado abre

## 7. Identidade visual

**Logótipo**
- Símbolo: um véu dourado que envolve uma aliança (`public/brand/simbolo-ouro.png` para fundos claros, `simbolo-claro.png` para fundos escuros)
- Nome: "VÉU & ALIANÇA" na fonte Lamoric Rowen
- Versões completas: `logo-marfim-ouro.png`, `logo-bordo.png`; versão horizontal: `logo-horizontal-escuro.png`

**Tipografia**
- **Lamoric Rowen** (`public/fonts/LamoricRowen.ttf`): títulos e logótipo. Só tem maiúsculas. Nunca abaixo de 18px: os acentos e a cedilha são muito finos e deixam de se ver.
- **Cormorant Garamond** (Google Fonts): frases de destaque e itálicos elegantes.
- **Inter** (Google Fonts): interface, formulários, texto corrido.
- Botões em maiúsculas, letter-spacing 2px, cantos retos.

**Cores da marca (Opção B)**
| Token | Hex | Uso |
|---|---|---|
| bordo-900 | #340913 | bordas do gradiente, rodapé |
| bordo-800 | #4A0E1A | fundo principal escuro, plano em destaque |
| bordo-700 | #6E1A2C | centro do gradiente |
| bordo-600 | #7B1830 | etiquetas e destaques sobre claro |
| ouro-300 | #F3DEAA | títulos sobre bordô |
| ouro-400 | #E2C688 | botões principais, linhas |
| ouro-500 | #C9A15A | molduras finas |
| marfim-50 | #FFFDF8 | cartões |
| marfim-100 | #F7EFE2 | fundo das secções claras |
| marfim-200 | #EFE3D1 | fundo alternativo |
| areia-300 | #E4D3BD | linhas e separadores |
| tinta | #2E1418 | texto principal sobre claro |
| texto-suave | #5A4446 | texto secundário |
| texto-claro | #E8D9C4 | texto sobre bordô |

**Estilo:** luxo discreto, muito espaço em branco, linhas douradas finas, sombras suaves, molduras em arco (como os convites), selo de cera. Sem gradientes chamativos nem emojis. Contraste mínimo AA.

## 8. Coleção de modelos de convite (v1)

| Modelo | Fundo | Cor do nome | Moldura | Estilo | Exemplo |
|---|---|---|---|---|---|
| Marfim & Ouro | #FFFDF8 | #7A5A22 | #C9A96E | Clássico, arco dourado, rosas brancas, selo | Beatriz & Rodrigo · 19/06/2027 · Sintra |
| Blush Romântico | #F8E6E3 | #8E4A4E | #C98B8B | Rosas rosa e bordô, pétalas a cair | Inês & Tiago · 24/07/2027 · Douro |
| Bordô Real | #5C1424 | #E6C98A | #C9A15A | Gala, outono/inverno | Carolina & Afonso · 16/10/2027 · Lisboa |
| Terracota | #F6E6D6 | #9A4A24 | #C46A3E | Campo, rosas laranja, pôr do sol | Marta & Nuno · 11/09/2027 · Évora |
| Sálvia Minimal | #E6EADF | #3E4A35 | #8C9A78 | Moderno, ramo de oliveira | Sofia & Duarte · 02/10/2027 · Comporta |
| Esmeralda & Ouro | #0F3B30 | #E2C688 | #C9A15A | Assinatura, padrão geométrico africano | Nzinga & Kiala · 16/10/2027 · Lisboa |

As referências de inspiração são 28 convites do Pinterest (casamento premium). Usam-se só como inspiração; nunca se copiam imagens nem layouts.

Fórmula premium: moldura em arco com linha dourada fina; flores realistas em aguarela nos cantos (nunca por trás do texto); nomes numa fonte caligráfica com o resto em maiúsculas serifadas espaçadas; bloco de data "SÁBADO | 19 | ÀS 15H30"; selo de cera; textura de papel; ícones finos de calendário, mapa e presentes.

## 9. Stack técnica

- **Front-end:** Next.js 14 (App Router) + TypeScript + Tailwind CSS + Framer Motion, alojado na Vercel
- **Back-end (fase seguinte):** Node.js + Express + Prisma no Render; PostgreSQL no Neon
- **Ficheiros (fotos, músicas, vídeos):** Cloudinary ou Cloudflare R2
- **Envios:** WhatsApp (link direto na v1; WhatsApp Business API depois) e email com Resend
- **Pagamentos:** Stripe (cartão) + um gateway português para MB Way e Multibanco (a escolher)
- **Imagens e vídeos da marca:** gerados no Higgsfield e no Magnific

**Modelo de dados (rascunho para o Prisma):** User, Event (casamento), Template (modelo), Invitation (configuração do convite), Guest (convidado/grupo com lugares e link pessoal), Rsvp, MenuChoice, Table, Gift, Contribution, Payment, Plan, Photo, Message.

## 10. Regras para o código

- Texto visível sempre em pt-PT, centralizado em `content/pt.ts`
- Dados (modelos, planos) em `data/`, nunca escritos à mão nos componentes
- Mobile-first; testar a 375px, 768px e 1440px
- Acessibilidade: `<button>` e `<a>` reais, `alt` nas imagens, foco visível, contraste AA, respeitar `prefers-reduced-motion`
- RGPD: páginas de privacidade e termos; aviso de cookies só se houver analytics
- Componentes pequenos e reutilizáveis; nada de bibliotecas de UI prontas
- Trabalhar por passos e esperar confirmação antes de avançar

## 11. Estado atual (26/11/2026)

- Domínio veuealianca.pt comprado e registado no DNS.pt (no Dominios.pt ainda aparece como "Pendente")
- Logótipo e símbolo feitos (pasta `public/brand/`)
- Escolhida a **Opção B (Noite bordô)** para a página inicial; referência visual em `referencia/opcao-b.html`
- O vídeo de fundo do topo vem do Magnific e vai para `public/videos/hero.mp4`
