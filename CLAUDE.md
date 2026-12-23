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
- Escolher um dos modelos da coleção (digitais, impressos ou nos dois formatos)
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
- Modelos próprios para o digital e para o papel (acrílico, faixa de seda, papel ondulado ou artesanal)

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
- `/entrar`, `/recuperar` e `/painel` (pedidos, estado, prova, pagamentos, convidados, mesas, presentes, fotos)
- `/sobre` (Sobre nós) e `/orcamento` (pedido de orçamento; por agora segue por email)
- `/ajuda`, `/contactos`, `/privacidade`, `/termos`
- `/c/[codigo]`: o convite que o convidado abre

## 7. Identidade visual

**Logótipo**
- Símbolo: um véu dourado que envolve uma aliança (`public/brand/simbolo-mais-curto-ouro.png`, desde 21/12/2026: anel com o ramo curto por dentro; o anterior é `simbolo-ouro.png`, `simbolo-claro.png` para fundos escuros)
- Nome: "VÉU & ALIANÇA" na fonte Lamoric Rowen
- Versões completas: `logo-marfim-ouro.png`, `logo-bordo.png`; versão horizontal: `logo-horizontal-escuro.png`

**Tipografia**
- **Lamoric Rowen** (`public/fonts/LamoricRowen.ttf`): títulos e logótipo. Só tem maiúsculas. Nunca abaixo de 18px: os acentos e a cedilha são muito finos e deixam de se ver.
- **Cormorant Garamond** (Google Fonts): frases de destaque e itálicos elegantes.
- **Inter** (Google Fonts): interface, formulários, texto corrido.
- Botões em maiúsculas, letter-spacing 2px, cantos retos.
- **Fontes dos sites de casamento (21/12/2026):** 18 famílias do Google Fonts (licença SIL OFL 1.1) em `public/fonts/casamento/`, declaradas em `styles/fontes-casamento.css` e catalogadas em `data/fontes.ts` (nomes: 8 caligráficas; títulos: 7; texto: 2). Os noivos escolhem a letra dos nomes, dos títulos e do texto no passo Personalizar do `/criar`. As predefinições mantêm o aspeto de antes (Cormorant itálico, Cormorant, Inter).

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

## 8. Coleção de modelos de convite (atualizada a 27/11/2026)

Os 6 modelos de exemplo iniciais (Marfim & Ouro, Blush Romântico, Bordô Real, Terracota, Sálvia Minimal, Esmeralda & Ouro) foram retirados. A coleção tem agora 10 modelos originais, desenhados em código (`components/ovs/InviteMock.tsx`, um `layout` por modelo) a partir das famílias de estilo das referências. Os dados vivem em `data/modelos.ts`: cada modelo tem `formato` (`digital`, `impresso` ou `ambos`), `layout`, `categoria` (preço do impresso), cores e `destaque` (aparece na faixa da página inicial).

| Modelo | Formato | Desenho (`layout`) | Estilo de preço | Exemplo |
|---|---|---|---|---|
| Hortênsia Azul | Digital | arco-flores | Romântico | Leonor & Miguel · 22/05/2027 · Cascais |
| Pêssego em Flor | Digital | arco-flores | Romântico | Matilde & Gonçalo · 05/06/2027 · Óbidos |
| Linha Pura | Digital | recorte | Moderno | Clara & Henrique · 17/04/2027 · Porto |
| Mármore Dourado | Digital | marmore | Elegante | Joana & Ricardo · 25/09/2027 · Sintra |
| Monograma & Oliveira | Digital e impresso | monograma | Elegante | Alice & Eduardo · 26/06/2027 · Alentejo |
| Moldura Real | Impresso | moldura | Elegante | Sara & Diogo · 15/05/2027 · Coimbra |
| Acrílico Floral | Impresso | acrilico | Luxo | Helena & Vasco · 13/11/2027 · Lisboa |
| Faixa de Seda | Impresso | faixa | Luxo | Rita & Bernardo · 10/07/2027 · Arrábida |
| Onda de Papel | Impresso | onda | Luxo | Mariana & Pedro · 09/10/2027 · Douro |
| Papel Artesanal | Impresso | deckle | Rústico | Beatriz & Tomás · 04/09/2027 · Monsaraz |

**Onde aparece o formato:** etiqueta em cada cartão ("Digital", "Impresso", "Digital e impresso"); filtro Todos/Digital/Impresso em `/modelos` (aceita `?formato=digital|impresso`); ligações "Ver modelos digitais/impressos" na secção da coleção da página inicial; no `/criar`, cada formato só mostra os seus modelos.

As referências de inspiração são 28 convites do Pinterest (casamento premium), guardadas em `referencia/convites-pinterest/` (fora do repositório, no `.gitignore`). São imagens de terceiros: usam-se só como inspiração; nunca se copiam imagens nem layouts, nem se publicam no site.

Fórmula premium: moldura em arco com linha dourada fina; flores realistas em aguarela nos cantos (nunca por trás do texto); nomes numa fonte caligráfica com o resto em maiúsculas serifadas espaçadas; bloco de data "SÁBADO | 19 | ÀS 15H30"; selo de cera; textura de papel; ícones finos de calendário, mapa e presentes.

## 9. Stack técnica

- **Front-end:** Next.js 14 (App Router) + TypeScript + Tailwind CSS + Sass (SCSS) + Framer Motion, alojado na Vercel
- **Estilos:** Tailwind para o dia a dia nos componentes; SCSS para estilos globais (`app/globals.scss`), mixins (`styles/_mixins.scss`) e componentes complexos em `*.module.scss` (envelope, molduras em arco, selo). Cores e fontes só no `tailwind.config.ts`; no SCSS usam-se as classes do Tailwind com `@apply` ou `theme("colors.bordo.800")`, nunca hex repetido.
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
- Vídeos: as versões leves que o site usa estão em `public/videos/` (escolhidas em `data/videos.ts`); todos os originais estão em `videos-originais/` (fora do git), uma subpasta por página, com a lista em `videos-originais/DESTINOS.md`; `anteriores/` e `site-anteriores/` guardam os vídeos antigos

## 12. Convite digital ou impresso

O cliente passa a escolher **como quer o convite**: **digital** (o produto original, enviado por link) ou **impresso** (convites físicos feitos por nós). Os dois caminhos partem do mesmo catálogo (`data/modelos.ts`) e pedem as mesmas informações do casamento.

**Regras desta alteração**
- O design está aprovado: páginas novas usam os mesmos componentes, cores, fontes e estilos (`components/ovs/`, `styles/overstory.css`). Não mexer na página inicial, no header nem no rodapé sem pedido.
- Textos em `content/pt.ts`; dados (preços incluídos) em `data/`, nunca escritos à mão nos componentes.

**Fluxo**
1. O cliente escolhe o formato: **Digital** ou **Impresso**.
2. Escolhe o modelo.
3. **Impresso:** indica a quantidade de convites e o site calcula **automaticamente o total a pagar**, a partir da tabela de preços em `data/`.
4. **Digital:** escolhe o plano (secção 3) e se o convite tem **música a tocar logo ao abrir** (sim ou não).
5. Preenche as **informações do casamento** que vão no convite.
6. Revê o resumo (modelo, formato, quantidade ou plano, total) e segue para pagamento.

**Informações do casamento (comuns aos dois formatos)**
- Nomes dos noivos
- Data e hora
- Cerimónia: local e morada
- Copo-d'água: local e morada
- Texto do convite (por exemplo, a frase de abertura e os nomes dos pais, se quiserem)
- Data-limite para confirmar presença e o contacto para isso
- Só no digital: fotografias, programa do dia, dress code, alojamento e a música (com a opção "tocar ao abrir")

**Decisões confirmadas (26/11/2026)**
- **Preço do impresso:** desde **3,20 € por convite a partir de 100 unidades**. O preço depende do **estilo do modelo** (moderno, rústico, elegante, etc.) e da quantidade (escalões). Quantidade mínima: 30. Envelope incluído; sem extras por agora. 5 estilos (Moderno, Rústico, Romântico, Elegante, Luxo) com 3 escalões (30, 50 e 100 unidades) em `data/estilos.ts`; cada modelo tem a sua `categoria` em `data/modelos.ts`.
- **Portes:** somados à parte, conforme a distância. Os convites saem de **Bragança**; 4 zonas pelo código postal em `data/portes.ts` (valores provisórios).
- **Música no digital:** sem custo. O cliente escolhe uma música da nossa biblioteca ou carrega a sua, e escolhe se toca logo ao abrir.

**Fica para depois:** o atelier (loja presencial) e o sistema de pedidos de orçamento que foram propostos antes não fazem parte desta fase.

**Estado:** registado a 26/11/2026. Página `/criar` feita (componente `components/ovs/CriarConvite.tsx`): formato, modelo, quantidade com total e portes ou plano e música, informações e resumo; o pedido segue por email até haver pagamentos. Biblioteca de músicas em `data/musicas.ts` (faixas por escolher). A primeira fase é só front-end (escolha do formato e do modelo, quantidade com total automático, formulário das informações e resumo). Gravar os pedidos, as contas e os pagamentos precisam do back-end, que ainda não existe.

**Editor do convite (27/11/2026, só front-end):** o passo 4 do `/criar` passou a "Personalizar". Tem as informações do casamento, a cor de destaque, a letra dos nomes e, no digital, a fotografia de capa e as secções a ligar ou desligar (`data/personalizar.ts`). O convite ao lado muda ao vivo (`InviteMock` com `dados` e `estilo`) e trocar de modelo não apaga nada. "Pré-visualizar o convite" abre por cima da página (`components/ovs/ConvitePrevia.tsx`): envelope com selo, convite, contagem, programa, locais, dress code, alojamento e confirmação de presença. Nada sai do `/criar` (sem ligações externas) e nada é gravado no servidor. O rascunho fica no `localStorage` (`va-criar-rascunho-v1`), sem a fotografia. Os tipos e as funções estão em `lib/convite.ts`; quando houver back-end, são o formato a gravar e a base da página `/c/[codigo]`.

## 13. Conta de cliente (decidido a 26/11/2026)

O cliente tem uma conta para **acompanhar o estado do convite e tomar decisões** sobre ele.

**Criação da conta:** no **fim do pedido**. O cliente escolhe o modelo e preenche tudo sem conta; no passo do pagamento indica o email e cria a palavra-passe, e a conta fica criada com o pedido lá dentro.

**Entrar:** **email e palavra-passe**, com "Esqueci-me da palavra-passe" (link de recuperação por email). Entrada no header: ícone "A minha conta" ao lado do botão do tema; no telemóvel, no menu. Páginas: `/entrar`, `/recuperar` e `/painel`.

**Quem acede:** **os dois noivos**. Quem faz o pedido convida o noivo ou a noiva por email; os dois veem tudo e podem decidir.

**O que o cliente pode fazer no painel**
- **Ver o estado** de cada pedido (com código, por exemplo `VA-0142`) e o histórico de mudanças.
- **Aprovar a prova** do convite impresso, ou pedir alterações com comentários. Só depois da aprovação segue para impressão.
- **Editar as informações** do casamento: no impresso, até aprovar a prova; no digital, a qualquer momento.
- **Pagar e ver faturas:** pagar o que falta, ver os pagamentos feitos e descarregar as faturas.
- **Gerir convidados** (só digital): lista, envio do convite, confirmações de presença, mesas e presentes.

**Estados dos pedidos**
- **Impresso:** Pedido recebido → Pagamento confirmado → Prova enviada → Prova aprovada → Em impressão → Enviado (com número de seguimento) → Entregue
- **Digital:** Em criação → Pago → Publicado → Enviado aos convidados (com o resumo das confirmações)
- Cada mudança de estado envia um email ao cliente.

**Precisa do back-end:** base de dados com contas e regras de acesso (cada cliente só vê os seus pedidos; o admin vê tudo), envio de emails e pagamentos.

**Estado (26/11/2026):** parte visual feita, sem back-end. Ícone "A minha conta" no header (no telemóvel, no menu); `/entrar` e `/recuperar` validam os campos mas ainda não entram; `/painel` mostra dados de exemplo (`data/painel-exemplo.ts`) com os estados (`data/estados.ts`), a aprovação da prova, as informações, os pagamentos, os convidados e o convite ao outro noivo. As ações só mudam o ecrã. Componentes: `components/ovs/Acesso.tsx` e `components/ovs/Painel.tsx`.

## 14. Nova direção: um site por casamento (21/12/2026)

**Substitui o que estiver em contradição nas secções 1, 2, 5, 8 e 12.** Vende-se um **site por casamento**, criado dentro do serviço, com endereço próprio (por exemplo `ana-e-joao.veuealianca.pt`). Esse site é o convite que se envia por WhatsApp. Os **convites impressos são um extra** do mesmo serviço, com QR code que abre o site do casal.

- **Modelos:** 6 no lançamento, desenhados só pelo Francisco. Os 10 atuais são demonstração. Nunca inventar modelos nem recriar um desenho de memória: montar com os elementos que ele entregar e mostrar lado a lado para aprovar.
- **Site principal:** vende pelo problema (convidados que não respondem, perguntas repetidas, pedir dinheiro, listas em Excel), com a solução ao lado.
- **Criação:** por perguntas simples, com pré-visualização; vê-se pronto antes de pagar e a conta cria-se no fim. O endereço escolhe-se na criação, com aviso de que mudá-lo quebra o link já partilhado.
- **Site do casal:** abertura, contagem, programa, locais com mapa, história, galeria, presentes (MB Way/IBAN direto aos noivos, sem retermos dinheiro), perguntas frequentes e confirmação por pessoa ou família. Português e inglês, à escolha do convidado. Fora do Google; só abre quem tem o link e só confirma quem está na lista.
- **Painel:** respostas em tempo real, quem falta, presentes, exportação, mensagem e lembrete por WhatsApp, edição livre. Sem painel de exemplo público nem ligação "admin" no login.
- **Textos:** voz humana, frases curtas, "vocês"; sem equipa, clientes nem testemunhos inventados.

**Por decidir pelo Francisco (não implementar valores sem perguntar):** 29/59 € ou 39/69 €; plano com papel (preço e quantidade); revisão humana em 24 h e alterações incluídas; devolução em 7 dias; IVA; renovação depois dos 12 meses; quantos modelos em cada plano.

**Ordem dos blocos** (ramo `site-por-casamento`, um commit por bloco, esperar aprovação entre blocos): 1 textos e página inicial · 2 estrutura do site do casal · 3 painel · 4 exemplo ao vivo · 5 impressos com QR · 6 preços, legal e limpeza · 7 telemóvel e acessibilidade.

**Estado:** bloco 1 feito a 21/12/2026. Os textos já descrevem o produto final; endereço próprio, respostas, presentes e painel ainda não funcionam (blocos 2 a 5).

**Textos finais (21/12/2026):** o Francisco entregou os textos de todo o site em `referencia/textos-site-2026-12-21.md` (só local, fora do git). Aplicam-se por blocos, com aprovação entre cada um. Regras: só o produto; nada sobre o fundador nem «feito em Bragança» fora da identificação legal; nenhuma promessa sem prova; «código de vestuário» em vez de «dress code»; contagens de modelos calculadas do catálogo.
- Feito: secções 1 e 2 (cabeçalho, menu, rodapé, página inicial), os cartões dos planos e a 8 (`/sobre`, agora «O serviço», nos menus).
- Por fazer: secções 3 a 7 e 9 a 14.
- Vídeos de cada página: escolhidos em `data/videos.ts` (versões leves em `public/videos/`; originais fora do git).
**Editor do site do casal (21/12/2026, só front-end):** no `/criar`, «Site do casamento» pede os nomes, a data e o modelo e abre um editor em ecrã inteiro (`components/ovs/CriarSite.tsx` e `EditorSite.tsx`): o site do casal ao lado (`SiteCasal.tsx`, igual ao que o convidado vê, em português ou inglês) e o painel com 11 partes (Capa, Boas-vindas, Programa, Locais, Confirmação, Alojamento, Código de vestuário, Presentes, Perguntas, História, Galeria), cada uma com estado (pronta, por rever, por preencher, escondida). Aspeto: modelo, cores, letras e música. «Publicar» mostra o endereço, o plano (de `data/planos.ts`) e o pedido por email. Dados e regras em `lib/site.ts`; rascunho em `va-site-rascunho-v1` (sem fotografias). Só confirma presença quem está na lista. O fluxo inspira-se nas capturas do JoinVows em `referencia/joinvows/` (fora do git): só a organização, nunca o desenho, os textos nem os preços. O caminho do papel saiu do `/criar` a 22/12/2026 (o `CriarConvite.tsx` foi apagado; está no histórico do git): o `/criar` abre logo no site do casamento.
**Modelos de site com vídeo (22/12/2026, aprovado):** 12 modelos, um por vídeo, em 4 temas (Alianças, Rústicos, Lugares, Detalhes), em `data/modelos-site.ts`. Cada modelo é um site completo: topo com o vídeo em ecrã inteiro (ou a fotografia de capa dos noivos) e as secções por baixo. Os textos são iguais em todos; mudam o vídeo, a paleta (5 cores tiradas do vídeo, AA) e as letras (nomes, títulos, texto). Os noivos podem trocar a cor de destaque e as letras; sem escolha, ficam as do modelo. Vídeos em `public/videos/modelos/` (1920 e 1280px, gerados do original de 1080p, máx. 10 s, sem som); originais em `videos-originais/modelos-site/`. Decidido também: os 10 modelos de demonstração (`data/modelos.ts`, `InviteMock`) saem de todo o lado, incluindo o papel, que fica sem modelos até haver novos.
- Feito: passo 1 (site do casal e editor do `/criar` com os modelos novos; rascunho em `va-site-rascunho-v2`) e passo 2 (`/modelos` com os 12 modelos e filtro por tema; `/modelos/[slug]` com o site a funcionar nos dois aparelhos, as cores, as letras e «Criar o nosso site com este modelo» → `/criar?formato=digital&modelo=…`; os slugs antigos dão 404). Componentes: `components/ovs/ModelosSite.tsx` e `Dispositivo.tsx`.
- **Mockups dos aparelhos (22/12/2026):** 6 PNGs entregues pelo Francisco em `public/mockups/` (3 MacBook, 3 iPhone), com a máscara do ecrã de cada um (`<id>-ecra.png`, gerada do próprio PNG) e os dados em `data/mockups.ts`; as coordenadas originais estão em `assets/mockups/`. O site é desenhado à largura real (1512 pontos no computador, 440 no telemóvel) e reduzido para caber no ecrã do mockup. O telemóvel é sempre o **iPhone 18 Pro Max desenhado em vetor** no `Dispositivo` (ecrã de 440 × 956 pontos, aro em titânio, Dynamic Island e botões), porque os PNG dos iPhones eram pequenos e ficavam com as bordas serrilhadas; os três PNG de iPhone ficam guardados mas não se usam. Usam-se no editor (Computador = MacBook Pro, Telemóvel = iPhone 18 Pro Max; em ecrãs com menos de 901px não há aparelho) nas páginas dos modelos e na escolha do modelo no `/criar` (filtro por tema, cada modelo num MacBook diferente com o iPhone à frente, já com os nomes que os noivos escrevem; ao lado, o modelo escolhido em maior). O vídeo do topo só carrega e toca quando está à vista.
- **`/criar` do site (22/12/2026):** um só ecrã largo: topo curto (sem perguntas frequentes), os nomes, a data e a hora numa faixa, os 12 modelos em toda a largura (filtro por tema, 3 colunas) e uma barra fixa em baixo com «Voltar», o modelo escolhido, os nomes e «Abrir o editor». Com um site guardado, mostra «Continuar a editar» com o modelo nos aparelhos ao lado.
- **Topo da página de cada modelo (22/12/2026):** `/modelos/[slug]` abre com o vídeo do próprio modelo (1920px), em vez do vídeo comum do cabeçalho; o `header.video` do `VeuSite` aceita um vídeo próprio além dos de `data/videos.ts`.
- **Frase de cada modelo (23/12/2026):** cada modelo tem `frase` (texto e, se for citação, `autor`) no seu ficheiro; aparece por baixo do nome no topo de `/modelos/[slug]`. Citações só com texto e autor confirmados (Camões, Vinicius de Moraes, 1 Coríntios 13,7, Cântico dos Cânticos 8,6); as outras são frases originais.
- **Cabeçalho com menu (23/12/2026, ligado só no Rosas Brancas):** `desenho.cabecalho: "menu"` dá ao site do casal as iniciais dos noivos como logótipo (na letra dos nomes), ligações às secções visíveis e «Confirmar presença»; em ecrãs estreitos (menos de 1000px de site) passa a botão de menu com um painel lateral (Esc fecha, foco preso, língua em baixo). Scroll animado próprio, porque o suave do browser não anda dentro dos aparelhos. Os outros modelos ficam com `"simples"`.
- **Página em secções (23/12/2026, ligada só no Rosas Brancas):** `desenho.pagina: "landing"` dá ao site do casal o desenho que o Francisco entregou (imagem com 11 partes), o mais igual possível: cabeçalho com «Início» e a secção atual sublinhada, ligações do desenho e botão com ✓; topo com a imagem à esquerda a desvanecer, os nomes com o «&» dourado, as boas-vindas, data | hora | local, dois botões em pílula e a contagem num cartão com raminho; atalhos num cartão branco; história com a fotografia em arco, linha dourada e ramo de folhas; programa em linha com ícones e pontos; local (cartão escuro) e vestuário (cartão claro, cores em círculos); alojamento; presentes com o botão sempre à vista; faixa bordô com envelope e selo, «Contamos convosco!» e flores; perguntas em duas colunas; rodapé bordô com as iniciais, a frase do modelo, data, local e redes sociais. Cores do Rosas Brancas: as originais do modelo (marfim #F7F5EE e #EEEBE0, texto #2F2E26 e #5E5C50, destaque dourado #7A5E26, que também faz de `--lp-ouro`; o bordô do desenho foi experimentado e retirado a 23/12/2026); letras Cormorant (nomes e títulos) e EB Garamond (texto). Onde faltam fotografias fica um espaço reservado (nome só no editor). Redes sociais dos noivos (Instagram, Facebook, YouTube) no editor, parte Confirmação; no editor os ícones não saem da página. Código em `PaginaLanding` (SiteCasal.tsx), textos em `convidado.<língua>.landing`, estilos `.lp-*` no fim de `styles/site-casal.css`.
- **Editar um modelo de cada vez (22/12/2026):** cada modelo tem o seu ficheiro em `data/modelos-site/<slug>.ts` (nome, tema, cores, letras e `desenho`) e a sua folha em `styles/modelos/<slug>.css` (regras começadas por `[data-modelo="<slug>"]`). O que se muda num não toca nos outros. `desenho` tem opções prontas (`topo` baixo/centro/esquerda, `veu` 0–1,5, `cantos` retos/suaves/arco, `titulos` normal/maiusculas, `texto` centro/esquerda; tipos em `data/modelos-site/tipos.ts`, comum em `desenhoPadrao`, regras no fim de `styles/site-casal.css`). A ordem do catálogo está em `data/modelos-site/index.ts`. Os 12 começam todos com `desenho: {}` (o aspeto aprovado).
- **Simulação do site pago (22/12/2026, só com `npm run dev`; desligada em produção por `simulacaoAtiva` em `lib/simulacao.ts`):** no «Publicar» do editor cria-se a conta (email e palavra-passe com 8 caracteres, que não se guarda) e simula-se o pagamento sem pedir dados (`SimularPagamento.tsx`). O `/painel` (`PainelSite.tsx`, substitui o painel de exemplo antigo) mostra os números, os convidados com o link pessoal (`/c/<codigo>`: WhatsApp com a mensagem pronta, copiar, abrir, lembrar, retirar), as respostas e a exportação para Excel (CSV). O convidado abre `/c/<codigo>` (`ConviteConvidado.tsx`): envelope, «Olá, <nome>», os lugares dele e a confirmação, que chega ao painel em tempo real (evento `storage`). `/c/noivos` é a pré-visualização dos noivos, sem formulário. O `/entrar` aceita o email da conta. Tudo no localStorage (`va-simulacao-v1`); «Apagar a simulação» no fim do painel. Textos em `simulacao` no fim de `content/pt.ts`. `Painel.tsx` e `data/painel-exemplo.ts` deixaram de ser usados (saem no passo 3).
- Por fazer: passo 3 (retirar os 10 modelos antigos de todo o lado, incluindo a faixa da página inicial, o admin e o papel, e atualizar a secção 8).
- Por decidir: o documento diz papel a 3,90 € por convite, mas `data/estilos.ts` tem preços por estilo e quantidade (3,20 € a 6,10 €).
