# Prompts para elementos dos convites (Magnific e Higgsfield)

Biblioteca de elementos originais para montar os modelos: flores, pétalas, ramos, molduras, selos, fitas e texturas.
Os prompts estão em inglês porque os geradores de imagem respondem melhor assim. Os elementos gerados são vossos
e podem ser usados nos modelos que vendem (ao contrário dos elementos do Canva ou de bancos de imagens sem licença alargada).

---

## 1. Como trabalhar (igual nas duas ferramentas)

1. **Gerar** com o bloco de estilo (secção 2) + o prompt do elemento (secção 4) + uma paleta (secção 3).
2. **Escolher** a melhor variação e usá-la como **imagem de referência de estilo** para todos os outros elementos da mesma coleção. É isto que faz as peças parecerem do mesmo artista.
3. **Tirar o fundo** (Magnific: Remove background · Higgsfield: Remove background) e guardar em **PNG transparente**.
4. **Aumentar a resolução** (Magnific: Upscale, modo fiel/"precision", sem inventar detalhe · Higgsfield: Upscale) até ~4000 px no lado maior.
5. **Linhas e ornamentos dourados:** passar a vetor (Magnific: Image to SVG) para ficarem nítidos em qualquer tamanho e no papel.
6. **Guardar** com nomes claros, por exemplo `flor-peonia-blush-01.png`, `ramo-oliveira-salvia-02.png`, `selo-bordo-01.png`, numa pasta por coleção.

**Regras para resultados limpos**
- Fundo **branco puro e liso**, sem sombra: o recorte sai perfeito.
- O elemento **inteiro dentro da imagem**, com margem à volta (nada cortado nas bordas).
- **Nunca texto, letras ou números** na imagem: o texto é sempre posto no admin.
- Um elemento por imagem (ou uma folha de vários elementos separados, ver 4.12).
- Formatos: quadrado 1:1 para flores soltas; 4:5 ou 2:3 para cantos e arcos; 3:1 para grinaldas e divisores; 5:7 para fundos e molduras de página inteira (a proporção dos convites).

---

## 2. Bloco de estilo (colar no início de todos os prompts)

**Aguarela fina (para flores, ramos, cantos, grinaldas)**
```
Fine-art botanical watercolor illustration for a luxury wedding invitation, hand-painted on cold-press cotton paper,
loose and delicate brushwork, soft translucent washes, subtle pigment blooms and gentle color bleeding at the edges,
fine pencil-like details on petals and stems, elegant and airy composition, muted refined colors, high detail,
isolated on a pure white background, no shadow, no paper texture behind the subject, nothing cropped,
generous empty margin around the subject, no text, no letters, no frame, no watermark
```

**Realista (para selos, fitas, papel, objetos)**
```
Ultra-realistic studio product photograph for a luxury wedding stationery brand, soft diffused daylight from the top left,
true-to-life materials and textures, shallow realistic detail, top-down view, isolated on a pure white seamless background,
very soft natural contact shadow only, nothing cropped, generous empty margin, no text, no letters, no logo, no watermark
```

**Dourado (para linhas, divisores e molduras finas)**
```
Elegant thin gold foil line art for a luxury wedding invitation, fine single-weight strokes, classic and refined,
perfectly symmetrical, metallic warm gold (#C9A15A) with a subtle foil sheen, flat on a pure white background,
no shadow, no texture, nothing cropped, no text, no letters, no watermark
```

---

## 3. Paletas (acrescentar ao fim do prompt)

Alinhadas com as cores da marca e dos modelos atuais.

| Paleta | Texto a acrescentar |
|---|---|
| Blush e marfim | `color palette: blush pink, soft ivory, champagne, pale sage green leaves` |
| Pêssego | `color palette: soft peach, apricot, cream, warm sage green leaves` |
| Hortênsia azul | `color palette: dusty powder blue, periwinkle, soft lilac, silver-green leaves` |
| Bordô e ouro | `color palette: deep burgundy, wine red, dusty rose, muted olive leaves, touches of gold` |
| Sálvia | `color palette: sage green, eucalyptus grey-green, ivory white flowers` |
| Terracota | `color palette: terracotta, burnt orange, sand, dried wheat, muted olive` |
| Branco total | `color palette: all-white and ivory flowers, very pale green leaves, minimal color` |

---

## 4. Prompts dos elementos

Colar: **[bloco de estilo] + [prompt do elemento] + [paleta]**.

### 4.1 Flores soltas (1:1), uma por imagem
```
a single garden rose in full bloom, three-quarter view, with two small leaves
```
Trocar a flor para criar a coleção:
- `a single lush peony, open, layered ruffled petals`
- `a single ranunculus, tightly layered petals`
- `a cluster of hydrangea florets, rounded head`
- `a single white anemone with a dark center`
- `a sprig of gypsophila (baby's breath), airy and delicate`
- `a single closed rosebud on a short stem`
- `a small spray of orange blossom with white flowers and glossy leaves`

### 4.2 Pétalas soltas (1:1)
```
a set of 12 individual loose rose petals scattered with space between each one, different sizes, curled and flat petals,
each petal fully separated so it can be cut out individually
```

### 4.3 Folhagem e ramos (2:3)
```
a single elegant olive branch with slender silver-green leaves and three small olives, gently curved
```
Variações:
- `a long eucalyptus sprig with round silver-dollar leaves`
- `a delicate fern frond, gently curved`
- `a trailing ivy vine with small leaves`
- `a dried pampas grass plume, soft and feathery`
- `a lemon branch with two small lemons and white blossoms`

### 4.4 Ramo de canto (4:5), para os cantos do convite
```
a corner floral arrangement designed to sit in the top-left corner of an invitation card,
flowers concentrated in the corner and leaves and small buds trailing outward along the top edge and down the left edge,
asymmetric, organic, leaving the rest of the canvas empty
```
(No editor pode ser espelhado para os outros cantos. Gerar também uma versão `designed for the bottom-right corner` para não ficarem iguais.)

### 4.5 Grinalda horizontal (3:1), para o topo ou base do convite
```
a horizontal floral garland swag, symmetrical, flowers gathered at the center and slender leaves tapering toward both ends,
long and thin composition
```

### 4.6 Arco floral (2:3), para modelos com moldura em arco
```
a tall arch-shaped floral frame, an empty arch outline formed by a very thin line of tiny leaves,
with lush flower clusters only at the two lower ends and a small spray at the top,
large empty space inside the arch for text
```

### 4.7 Coroa circular (1:1), para monogramas
```
a circular floral wreath, thin and airy, leaves and small flowers following a perfect circle,
slightly heavier at the bottom, completely empty center for a monogram
```

### 4.8 Ramalhete (2:3)
```
a small hand-tied bridal bouquet tied with a thin silk ribbon, flowers and trailing greenery, elegant and loose
```

### 4.9 Selo de cera (1:1), realista
```
a single round wax seal, top-down view, slightly irregular hand-poured edge, smooth empty center with no stamp design,
subtle glossy highlights, deep burgundy wax
```
Variações de cor: `antique gold wax` · `sage green wax` · `ivory white wax` · `dusty blue wax`.
(Centro vazio de propósito: as iniciais dos noivos entram por cima no admin.)

### 4.10 Fita de seda (3:1), realista
```
a length of ivory silk ribbon lying flat with soft natural folds and frayed ends, horizontal, satin sheen
```
Variações: `tied in a loose elegant bow` · `in dusty rose silk chiffon` · `in sage green velvet`.

### 4.11 Linhas e ornamentos dourados (bloco dourado)
- Divisor (3:1): `an ornamental horizontal divider with a small central flourish and thin tapering lines on each side`
- Cantos (1:1): `a single ornamental corner flourish for the top-left corner of a frame`
- Moldura (5:7): `a thin double-line rectangular frame with small ornamental corners, empty inside, page proportions 5:7`
- Arco (5:7): `a thin double-line arch frame, tall arch on top and straight sides, empty inside`
- Pequenos ícones: `a set of minimal line icons: two interlocking wedding rings, a champagne toast, a calendar, a map pin, a gift box, an envelope, evenly spaced, separated` (depois recortar um a um)

### 4.12 Folha de elementos (2:3), para gerar muitos de uma vez
```
a botanical element sheet with 9 separate watercolor elements arranged in a loose grid with wide white space between them:
two single flowers, two small buds, two leaf sprigs, one small branch, a few loose petals and a tiny cluster of berries,
each element fully separated and not touching any other
```
(Depois recortar cada elemento. Ótimo para manter todos no mesmo estilo.)

### 4.13 Texturas de fundo (5:7), sem tirar o fundo
```
Ultra-realistic close-up of a sheet of premium cotton rag paper, soft natural fibers, subtle uneven texture,
warm ivory color, evenly lit, flat, no objects, no shadow, no text, seamless and uniform
```
Variações:
- `handmade paper with visible fibers and tiny flower inclusions`
- `a sheet of paper with natural deckle (torn) edges on all four sides, on a pure white background` (este sim, tirar o fundo)
- `soft watercolor wash background, very pale blush fading to ivory, subtle and even, no shapes` (para fundos de convites digitais)

---

## 5. Toque português (diferencia a coleção)

Elementos que lembram as regiões onde se casa em Portugal, com o mesmo bloco de aguarela:

| Região | Prompt |
|---|---|
| Alentejo | `olive branches and wild lavender sprigs` |
| Douro | `grapevine leaves with small bunches of grapes and vine tendrils` |
| Algarve | `almond blossom branches and a lemon sprig` |
| Açores | `lush hydrangea heads in blue and lilac` |
| Sintra / Cascais | `wisteria clusters hanging gracefully` |
| Minho | `camellia flowers with glossy dark leaves` |
| Lisboa | `bougainvillea sprays in soft magenta` |

E um padrão discreto inspirado (não copiado) em azulejo, com o bloco dourado ou em azul:
```
a delicate original line pattern inspired by the geometry of traditional Portuguese tiles, very thin lines,
seamless repeating tile, single color dusty blue on white, minimal and elegant, no text
```

---

## 6. Diferenças entre as ferramentas

**Magnific**
- Gerar com o modelo de imagem mais realista disponível; usar a primeira peça boa como *style reference* nas seguintes.
- "Variations" para tirar várias versões do mesmo elemento.
- "Remove background" → "Upscale" (modo fiel, criatividade baixa, para não mudar o desenho) → "Image to SVG" só nos dourados.
- Tem banco de imagens licenciado: se usarem algum elemento de lá, confirmar que a licença permite uso em templates vendidos.

**Higgsfield**
- Gerar em lote (várias imagens por prompt) e escolher; usar imagem de referência para manter o estilo.
- "Remove background" e "Upscale" no fim.
- "Outpaint" serve para dar mais margem se um elemento sair cortado.

---

## 7. Depois de gerar

- Para já: montar a arte no Canva ou no Figma **só com estes elementos vossos**, exportar PNG 5:7 sem texto e carregar no admin em **Arte própria** (ou **Misto**, com um PNG transparente por cima de um desenho da coleção).
- Mais tarde: estes PNG passam a ser a biblioteca do editor "Em branco" do admin.

---

## 8. Kits completos numa só imagem

Os geradores criam uma imagem por pedido. Para ter **vários elementos de uma vez**, pede-se uma **folha de clipart** (kit) com os elementos separados numa grelha e depois corta-se. Para ter **um fundo de convite já montado**, pede-se a composição inteira.

### 8.1 Kit de elementos (folha de clipart), formato 3:2 ou 1:1, na resolução mais alta
```
Watercolor floral clipart set for luxury wedding invitations, a design kit of 12 separate hand-painted elements
arranged in a clean 4 by 3 grid on a pure white background, wide white space between every element,
no element overlapping or touching another, each element complete and not cropped:
3 single peonies (front view, side view, closed bud), 2 garden roses, 1 hydrangea cluster,
2 eucalyptus sprigs, 1 olive branch, 1 small corner bouquet, 1 short horizontal garland, 1 group of 5 loose petals.
All elements in the same loose fine-art watercolor style, soft translucent washes, same soft light,
no text, no labels, no numbers, no frame, no shadows, no paper texture.
color palette: blush pink, soft ivory, champagne, pale sage green leaves
```
Trocar a lista de elementos e a paleta para outros kits:
- **Kit de folhagem:** `4 eucalyptus sprigs, 3 olive branches, 2 fern fronds, 2 trailing ivy vines, 1 pampas plume`
- **Kit de cantos e grinaldas (2 por 2):** `2 corner bouquets for the top-left corner, 1 corner bouquet for the bottom-right corner, 1 long horizontal garland`
- **Kit de pétalas e pormenores:** `20 loose petals of different sizes, 6 tiny buds, 4 small berry clusters, 4 tiny leaves`
- **Kit dourado (bloco dourado):** `2 horizontal dividers, 4 corner flourishes, 1 small laurel wreath, 1 thin arch frame, 6 minimal icons (rings, champagne toast, calendar, map pin, gift, envelope)`
- **Kit de selos (bloco realista):** `6 round wax seals with smooth empty centers: burgundy, antique gold, sage green, ivory, dusty blue, blush`

**Cortar o kit**
- **Magnific:** "Split grid" corta a grelha em imagens separadas; depois "Remove background" e "Upscale" em cada uma.
- **Higgsfield:** recortar cada elemento (no Higgsfield, no Canva ou no Figma) e depois "Remove background" e "Upscale".
- Quanto maior a resolução do kit (2K ou 4K), melhor fica cada elemento depois de cortado.

### 8.2 Fundo de convite completo, formato 5:7
Já com as flores no sítio e o centro vazio para o texto. Carrega-se diretamente no admin em **Arte própria**.
```
A complete luxury wedding invitation background, portrait card in 5:7 proportions, fine-art watercolor,
a lush floral arrangement flowing from the top-left corner along the top edge,
a smaller matching arrangement in the bottom-right corner, a very thin gold arch line framing the center,
large empty soft ivory area in the middle for text, subtle cotton paper texture, balanced and elegant,
no text, no letters, no names, no numbers, no watermark.
color palette: blush pink, soft ivory, champagne, pale sage green leaves
```
Variações de composição (trocar a frase das flores):
- `a symmetrical floral garland across the top and a small spray at the bottom center`
- `a single elegant olive branch curving along the left side, minimal, lots of empty space`
- `a circular floral wreath in the upper third with an empty center for a monogram`
- `flowers framing all four corners, lighter at the top, fuller at the bottom`

### 8.3 Gerar vários de uma vez
- **Higgsfield:** subir o número de imagens por geração (até 4) ou usar o modo em lote; todas saem com o mesmo prompt e escolhe-se a melhor.
- **Magnific:** "Variations" a partir da melhor imagem, para tirar versões no mesmo estilo.

---

## 9. Prompts completos para modelos e molduras (prontos a colar)

Cada prompt já tem tudo: estilo, composição, paleta e o que evitar. Não é preciso juntar blocos.
Formato **5:7 (vertical)**, a resolução mais alta, 4 imagens por geração.

**Porque estes prompts funcionam**
- `flat artwork filling the entire image edge to edge, no mockup`: sem isto o gerador faz uma fotografia do convite em cima de uma mesa.
- `empty central area for text` + `absolutely no text`: deixa o espaço livre e evita letras inventadas.
- `keep all decoration at least 5% away from the edges`: margem de segurança para o corte na impressão.

### 9.1 Modelos completos (um por estilo de preço)

**Romântico: arco com flores em aguarela**
```
Flat luxury wedding invitation artwork in 5:7 portrait proportions, filling the entire image edge to edge,
straight-on view, no mockup, no table, no perspective, no hands.
Soft ivory cotton paper background with a very subtle texture. A tall elegant arch outlined by a very thin
champagne-gold line in the center. Fine-art watercolor peonies, garden roses and trailing sage leaves
gathered at the top-left of the arch and at the bottom-right, flowing gently along the arch line.
Large empty central area inside the arch for text. Keep all decoration at least 5% away from the edges.
Color palette: blush pink, soft peach, ivory, champagne gold, pale sage green.
Absolutely no text, no letters, no names, no numbers, no placeholder lines, no watermark. Print quality, 300 dpi look.
```

**Elegante: moldura dupla dourada com cantos ornamentados**
```
Flat luxury wedding invitation artwork in 5:7 portrait proportions, filling the entire image edge to edge,
straight-on view, no mockup, no table, no perspective.
Warm ivory paper background with a subtle linen texture. A refined double-line rectangular frame in thin
gold foil with small classical ornamental flourishes in the four corners, perfectly symmetrical.
A small delicate spray of white roses and olive leaves at the top center and a matching smaller one
at the bottom center. Large empty central area for text. Keep all decoration at least 5% away from the edges.
Color palette: ivory, antique gold, white, muted olive green.
Absolutely no text, no letters, no names, no numbers, no placeholder lines, no watermark. Print quality, 300 dpi look.
```

**Luxo: fundo escuro com ouro**
```
Flat luxury wedding invitation artwork in 5:7 portrait proportions, filling the entire image edge to edge,
straight-on view, no mockup, no table, no perspective.
Deep burgundy background with a subtle velvet-like texture. A thin gold foil arch frame with a fine inner
second line, elegant and symmetrical. Lush dark florals in deep wine red, dusty rose and touches of gold leaf
cascading from the top-right corner and a smaller cluster at the bottom-left. Large empty central area for text.
Keep all decoration at least 5% away from the edges.
Color palette: deep burgundy, wine red, dusty rose, warm gold.
Absolutely no text, no letters, no names, no numbers, no placeholder lines, no watermark. Print quality, 300 dpi look.
```
(Trocar `Deep burgundy` por `Deep emerald green` para uma versão esmeralda e ouro.)

**Moderno: minimalista**
```
Flat minimalist wedding invitation artwork in 5:7 portrait proportions, filling the entire image edge to edge,
straight-on view, no mockup, no table, no perspective.
Clean warm white paper background with a barely visible texture. One single elegant watercolor eucalyptus sprig
placed diagonally in the bottom-left corner, and one very thin straight line in soft grey near the top.
Lots of empty space, calm and modern, large empty area for text. Keep all decoration at least 5% away from the edges.
Color palette: warm white, sage green, soft grey.
Absolutely no text, no letters, no names, no numbers, no placeholder lines, no watermark. Print quality, 300 dpi look.
```

**Rústico: papel artesanal e flores secas**
```
Flat rustic wedding invitation artwork in 5:7 portrait proportions, filling the entire image edge to edge,
straight-on view, no mockup, no table, no perspective.
Handmade natural paper background with visible fibers and tiny dried flower inclusions. Watercolor dried flowers,
pampas grass, wheat stalks and olive leaves arranged along the bottom edge and rising up the left side,
tied with a thin twine bow. Large empty upper and central area for text. Keep all decoration at least 5% away from the edges.
Color palette: sand, terracotta, cream, dried wheat, muted olive.
Absolutely no text, no letters, no names, no numbers, no placeholder lines, no watermark. Print quality, 300 dpi look.
```

**Português: inspirado em azulejo**
```
Flat wedding invitation artwork in 5:7 portrait proportions, filling the entire image edge to edge,
straight-on view, no mockup, no table, no perspective.
White paper background. An original delicate border inspired by the geometry of traditional Portuguese tiles,
hand-painted in cobalt and soft blue watercolor, running along the top and bottom edges only, with small
blue hydrangeas and lemon leaves at the corners. Large empty central area for text.
Keep all decoration at least 5% away from the edges.
Color palette: white, cobalt blue, powder blue, a touch of lemon yellow and green.
Absolutely no text, no letters, no names, no numbers, no placeholder lines, no watermark. Print quality, 300 dpi look.
```

### 9.2 Molduras (para pôr por cima de qualquer fundo)

Geradas em **fundo branco puro** e depois **sem fundo** (PNG transparente). No admin usam-se em **Misto**
(por cima de um desenho da coleção) ou juntam-se a um fundo no Canva/Figma.

Bloco comum (colar no fim de cada moldura):
```
5:7 portrait proportions, the frame fills the image with a small even margin, perfectly centered,
empty inside, on a pure white background, flat, no shadow, no paper texture, no mockup,
absolutely no text, no letters, no numbers, no watermark
```

| Moldura | Prompt |
|---|---|
| Arco dourado fino | `an elegant thin double-line arch frame in warm gold foil, tall rounded arch on top and straight sides, fine classic proportions` |
| Arco botânico | `a tall arch frame drawn by a delicate line of tiny watercolor sage leaves, with small blush flowers at the base of each side` |
| Retângulo clássico | `a thin double-line rectangular gold foil frame with small refined ornamental flourishes in each corner` |
| Oval com louros | `an oval frame made of a fine watercolor laurel and olive leaf garland, a small ribbon tie at the bottom` |
| Moldura floral completa | `a light floral border around all four sides, watercolor roses and leaves fuller at the top-left and bottom-right corners, thin elsewhere` |
| Art déco | `a geometric art deco frame in thin gold lines, stepped corners and a small fan motif at the top center` |
| Mancha de aguarela | `a soft arch-shaped watercolor wash in pale blush with irregular painterly edges, to sit behind text` |
| Papel rasgado | `a sheet of warm ivory paper with natural deckle (torn) edges on all four sides` |
| Duplo cartão | `two stacked invitation cards slightly offset, the back card in sage green and the front card in ivory, deckle edges` |

**Dica:** nas molduras douradas, passar a SVG no Magnific ("Image to SVG"). Ficam perfeitas em qualquer tamanho e no papel.

### 9.3 Se o resultado não ficar bem

| Problema | Acrescentar ao prompt |
|---|---|
| Aparece texto ou letras falsas | `the card is completely blank, decoration only` |
| Sai como fotografia numa mesa | `digital flat artwork file, not a photograph` |
| Flores por trás do espaço do texto | `the central 60% of the card is completely empty` |
| Muito carregado | `airy, minimal, lots of negative space` |
| Moldura torta ou assimétrica | `perfectly symmetrical, perfectly straight lines, centered` |
| Cores demasiado vivas | `muted, desaturated, refined colors` |
