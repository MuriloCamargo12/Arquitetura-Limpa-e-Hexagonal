# Arquitetura

Projeto de **aprendizado de design de software**. A API é só o pretexto: um controle simples de finanças (cadastro, login, transações e extrato mensal) organizado com **arquitetura limpa** e **arquitetura hexagonal**.

O objetivo é ver, no código, como a regra de negócio fica isolada de Express, Knex, bcrypt e JWT — e como dá para trocar essas ferramentas sem reescrever os casos de uso.

## A ideia

As duas abordagens se encontram no mesmo desenho.

**Arquitetura limpa** organiza o código em camadas e impõe uma regra de dependência: o que está dentro não conhece o que está fora. O núcleo fala de usuário, transação e saldo. Ele não importa `express`, `knex`, `bcrypt` nem `jsonwebtoken`. Quem precisa dessas bibliotecas são as bordas.

**Arquitetura hexagonal** dá nome às fronteiras. O núcleo declara **portas** (interfaces). O mundo externo entra e sai por **adaptadores** que implementam essas portas. O caso de uso não escolhe MySQL nem bcrypt; ele pede "uma coleção de usuários" e "um jeito de criptografar senha". A composição, em `src/index.ts`, é quem liga cada porta a um adaptador concreto.

```
        HTTP (Express)
              │
              ▼
        controllers          ← adaptadores de entrada
              │
              ▼
           core              ← casos de uso, entidades, portas
              │
              ▼
        adaptadores          ← adaptadores de saída
         /db  /auth
              │
              ▼
     MySQL · bcrypt · JWT
```

A seta de dependência aponta para o núcleo. `ColecaoUsuarioDB` importa `ColecaoUsuario`. `RegistrarUsuario` não importa `ColecaoUsuarioDB`.

## Estrutura

```
src/
  core/                  regra de negócio
    shared/              CasoDeUso, Id, ProvedorToken
    usuario/             entidade, portas e casos de uso de usuário
    transacao/           entidade, portas, saldo e casos de uso de transação
  controllers/           entrada HTTP: traduz request em chamada de caso de uso
  adaptadores/
    db/knex/             saída para o banco (Knex + MySQL)
    auth/                saída para criptografia e token
  index.ts               composição: instancia adaptadores e injeta nos casos de uso
test/
  core/                  testes do núcleo, sem HTTP e sem banco
  api/                   testes da API rodando
  fake/                  adaptador em memória, usado no lugar do banco
```

## Núcleo

Tudo que é regra fica em `src/core`.

| Peça | Papel |
| --- | --- |
| `CasoDeUso` | Contrato único: `executar(entrada)` devolve uma saída. |
| `RegistrarUsuario` | Gera o id, criptografa a senha e recusa e-mail duplicado. |
| `LoginUsuario` | Confere a senha e emite um token. A senha não volta na resposta. |
| `SalvarTransacao` | Cria ou atualiza uma transação se ela pertence ao usuário autenticado. |
| `ExtratoMensal` | Busca as transações do mês e devolve o saldo consolidado. |
| `Saldo` | Soma total, receitas (`valor > 0`) e despesas (`valor < 0`). |

`Usuario` e `Transacao` são os modelos do domínio. Não são tabelas e não são o body do Express.

## Portas

Porta é a interface que o núcleo define para falar com o exterior. Está do lado de dentro.

| Porta | O que o núcleo pede |
| --- | --- |
| `ColecaoUsuario` | Inserir usuário e buscar por e-mail. |
| `ColecaoTransacao` | Adicionar, atualizar e buscar transações. |
| `ProvedorCriptografia` | Criptografar e comparar senha. |
| `ProvedorToken` | Gerar e validar token. |

O caso de uso recebe essas portas no construtor. Isso é injeção de dependência: `RegistrarUsuario` funciona com qualquer objeto que cumpra `ColecaoUsuario` e `ProvedorCriptografia`.

## Adaptadores

Adaptador é a implementação concreta de uma porta. Está do lado de fora.

| Adaptador | Porta | Detalhe |
| --- | --- | --- |
| `ColecaoUsuarioDB` | `ColecaoUsuario` | Persiste em MySQL via Knex. |
| `ColecaoTransacaoDB` | `ColecaoTransacao` | Persiste transações via Knex. |
| `BcryptAdapter` | `ProvedorCriptografia` | Hash real com bcrypt. É o que a API usa. |
| `JwtAdapter` | `ProvedorToken` | JWT com expiração de 1 hora. |
| `InverterSenha` | `ProvedorCriptografia` | Exemplo didático: inverte a string. |
| `SenhaComEspaco` | `ProvedorCriptografia` | Exemplo didático: separa os caracteres com espaço. |
| `UsuarioEmMemoria` | `ColecaoUsuario` | Lista em memória, usada nos testes do núcleo. |

`InverterSenha` e `SenhaComEspaco` existem para deixar a troca visível. O caso de uso não muda; muda só o objeto passado no construtor. Em produção entra o bcrypt. No teste entra um fake.

Os controllers são adaptadores de **entrada**. Eles conhecem `req` e `res`, chamam `casoDeUso.executar(...)` e traduzem sucesso ou erro em status HTTP. A regra de "usuário já existe" não mora no controller.

`UsuarioMiddleware` também é borda: lê o header `Authorization`, valida o token pela porta `ProvedorToken` e coloca o usuário na request. As rotas de transação e extrato passam por ele.

## Onde as peças se encontram

`src/index.ts` é a composição. É o único lugar que conhece, ao mesmo tempo, o caso de uso e o adaptador concreto:

```ts
const colecaoUsuario = new ColecaoUsuarioDB()
const provedorCriptografia = new BcryptAdapter()

const registrarUsuario = new RegistrarUsuario(colecaoUsuario, provedorCriptografia)
new RegistrarUsuarioController(app, registrarUsuario)
```

Trocar o banco ou o hash significa criar outro adaptador e alterar essa ligação. `RegistrarUsuario.executar` continua igual.

## Rotas

| Método | Caminho | Acesso |
| --- | --- | --- |
| `POST` | `/registrar` | Aberto. Body: `nome`, `email`, `senha`. |
| `POST` | `/login` | Aberto. Body: `email`, `senha`. Devolve usuário e token. |
| `POST` | `/transacao` | Bearer token. Cria uma transação. |
| `POST` | `/transacao/:id` | Bearer token. Atualiza a transação. |
| `GET` | `/extrato/:ano/:mes` | Bearer token. Lista do mês e saldo (`total`, `receitas`, `despesas`). |

## Como rodar

Requisitos: Node.js e um MySQL acessível pela `DB_URL`.

```bash
npm install
```

Crie um `.env` na raiz (ele não vai para o git):

```
DB_URL=mysql://usuario:senha@localhost:3306/arquitetura
PORT=3001
JWT_SECRET=um-segredo-longo
```

Suba as migrations e a API:

```bash
npm run migrate:up
npm run dev
```

A API escuta em `http://localhost:3001`.

Testes:

```bash
npm test
```

`test/core` exercita a regra com `UsuarioEmMemoria` e provedores falsos, sem subir servidor. `test/api` chama a API no ar (`API_URL` em `test/.env.ts`, por padrão `http://localhost:3001`).

## O que observar enquanto estuda

- Um arquivo em `src/core` não deve importar nada de `controllers` ou `adaptadores`.
- Uma porta nova nasce no núcleo. O adaptador vem depois e implementa essa interface.
- O teste de unidade do caso de uso não precisa de MySQL: basta um fake que cumpra a mesma porta, como `UsuarioEmMemoria`.
- Framework é detalhe. Express entrega o HTTP hoje; a regra de registrar usuário continuaria a mesma atrás de outra entrada.
