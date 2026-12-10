# Como cadastrar e editar produtos (Supabase)

Tudo é feito no painel do Supabase, em **Table Editor** (menu da esquerda).
As mudanças aparecem no site em até **1 minuto**, sem precisar publicar nada.

## As 4 tabelas

| Tabela | O que guarda | Uma linha por… |
|---|---|---|
| `produtos` | nome, preço, selo, descrição, detalhes | produto |
| `produto_cores` | nome da cor, bolinha de cor, fotos | cor de cada produto |
| `produto_tamanhos` | tamanhos e a tabela de medidas | tamanho de cada produto |
| `estoque` | quantidade disponível | produto + cor + tamanho |

Elas se ligam pelo **slug** do produto (o nome curto que aparece na URL, ex.: `camiseta-oversized-001`)
e pelo **nome curto da cor** (ex.: `preta`).

---

## Tarefas do dia a dia

### Mudar o estoque
1. Table Editor → `estoque`.
2. Clique duas vezes na célula `quantidade` da linha certa, digite o número, Enter.
3. `0` = esgotado (o site mostra "Esgotado" sozinho).

### Mudar preço, nome ou descrição
1. Table Editor → `produtos`.
2. Edite a célula. O **preço é em reais com ponto**: `129.00`, `149.90`.

### Tirar um produto do site (sem apagar)
Em `produtos`, desmarque a coluna **ativo**. Para voltar, marque de novo.

---

## Cadastrar um produto novo (passo a passo)

### 1. Enviar as fotos
1. Menu da esquerda → **Storage** → pasta **produtos**.
2. **Upload file** e escolha as fotos (frente de cada cor e, se tiver, costas).
   Use fotos quadradas, fundo branco, em `.webp` ou `.jpg`, até 5 MB.
   Dê nomes simples, sem espaço nem acento: `003-preta.webp`, `003-costas-preta.webp`.
3. Para cada foto: clique nela → **Get URL** (ou *Copy URL*). Guarde os links.

### 2. Criar o produto
Table Editor → `produtos` → **Insert → Insert row**:
- `slug`: nome curto para a URL, só minúsculas, números e hífen. Ex.: `camiseta-oversized-003`
- `nome`: `CAMISETA OVERSIZED - 003`
- `preco`: `129.00`
- `selo`: `100% ALGODÃO` (etiqueta vermelha na foto; pode deixar vazio)
- `descricao`: o texto da descrição
- `detalhes`: a lista da aba Detalhes, no formato `["100% algodão", "Modelagem oversized"]`
- `ordem`: posição na loja (1 aparece primeiro)
- `ativo`: deixe **desmarcado** até terminar tudo; marque no fim

### 3. Cadastrar as cores
`produto_cores` → **Insert row**, uma linha por cor:
- `produto`: o slug do passo 2
- `cor`: nome curto, sem acento. Ex.: `preta`
- `nome`: como aparece no site. Ex.: `Preta`
- `cor_hex`: cor da bolinha. Preta `#000000`, branca `#F1F1F1`
- `foto_frente`: o link da foto (passo 1)
- `foto_costas`: o link da foto das costas (opcional)
- `ordem`: 1, 2, 3…

### 4. Cadastrar os tamanhos
`produto_tamanhos` → uma linha por tamanho:
- `produto`: o slug
- `tamanho`: `P`, `M`, `G`…
- `largura_cm` e `comprimento_cm`: medidas da tabela (pode deixar vazio)
- `ordem`: P = 1, M = 2, G = 3

### 5. Cadastrar o estoque
`estoque` → uma linha para **cada combinação** de cor e tamanho
(ex.: 2 cores × 3 tamanhos = 6 linhas):
- `produto`, `cor`, `tamanho`: iguais aos cadastrados acima
- `quantidade`: quantas peças tem

### 6. Publicar
Volte em `produtos` e marque **ativo**. Em até 1 minuto o produto aparece na loja.

---

## Se algo der errado
- **"violates foreign key constraint"**: o `produto`, a `cor` ou o `tamanho` digitado não existe
  na tabela de cima. Confira se está escrito igual (minúsculas, sem acento, sem espaço).
- **"violates check constraint"**: algum campo está fora do formato (slug com espaço ou acento,
  preço zero, cor sem `#`, estoque negativo).
- **Produto não aparece**: confira se está `ativo` e se tem pelo menos uma cor e um tamanho.
- **Foto não aparece**: confira se o link foi copiado inteiro e se a foto está na pasta `produtos`.
