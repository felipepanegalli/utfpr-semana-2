# Serviços AWS — mini site estático

Site de apresentação dos principais serviços da AWS, feito em HTML, CSS e JavaScript puros
(sem build, sem dependências) para o exercício de **hospedagem de site estático no Amazon S3**.

## Estrutura

| Arquivo      | Papel                                                                 |
| ------------ | --------------------------------------------------------------------- |
| `index.html` | Página principal — deve ser o **Index document** do bucket            |
| `error.html` | Página de erro (404/403) — deve ser o **Error document** do bucket     |
| `style.css`  | Estilos, layout responsivo e temas claro/escuro                       |
| `script.js`  | Busca, filtros por categoria, menu mobile e tema persistido           |

Recursos: 12 serviços, 7 categorias, busca instantânea, filtro combinado com busca,
tema claro/escuro salvo no `localStorage`, menu mobile e animações de entrada.

## Testar localmente

Sempre teste por um servidor local (não abra via `file://`), porque `error.html`
referencia os arquivos pela raiz do site:

```bash
cd "02. Front-end Estático e Entrega Contínua"
python3 -m http.server 8000
# abra http://localhost:8000
```

## Publicar no S3 (console)

1. Crie um bucket com nome único global (ex.: `meusite-aws-seunome`) em uma região próxima.
2. Faça upload de `index.html`, `error.html`, `style.css` e `script.js` na **raiz** do bucket.
3. Em **Properties → Static website hosting**, habilite e configure:
   - **Index document:** `index.html`
   - **Error document:** `error.html`
4. Libere leitura pública **apenas para este bucket de exercício**:
   - Desmarque "Block all public access" (em **Permissions**);
   - Em **Bucket policy**, adicione (trocando `SEU-BUCKET`):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadDoSiteEstatico",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::SEU-BUCKET/*"
    }
  ]
}
```

5. Acesse o **endpoint do site** exibido em Static website hosting
   (`http://SEU-BUCKET.s3-website-REGIAO.amazonaws.com`).
6. Teste a página de erro com uma URL inexistente, por exemplo:
   `.../pagina-que-nao-existe`.

> Em contas novas o S3 pode levar alguns minutos para liberar o acesso público.
> Nunca use essa política em buckets com dados sensíveis: para produção, prefira
> CloudFront + OAC e mantenha o bucket privado.

## Publicar via AWS CLI (opcional)

```bash
aws s3 sync . s3://SEU-BUCKET --delete --exclude "README.md"
aws s3 website s3://SEU-BUCKET --index-document index.html --error-document error.html
```

## Detalhes para a entrega do exercício

- `error.html` usa caminhos absolutos (`/style.css`, `/script.js`, `/index.html`).
  Isso é intencional: no S3 a URL original é mantida quando o documento de erro aparece,
  então caminhos relativos quebrariam em caminhos mais profundos (ex.: `/a/b`).
- Como é um site público de demonstração, evite dados reais e mantenha o bucket
  separado de qualquer recurso importante.
- Para testar cache, use uma janela anônima após reenviar um arquivo (o navegador
  pode manter CSS/JS antigos em cache).
