# ROTA FORTE — Gestão de Rotas para Motoristas de Caminhão

Projeto acadêmico em **React + Vite + Supabase**, com CRUD de pessoas, caminhões e rotas/viagens.

## O que já está pronto

- Painel inicial com indicadores de rotas, viagens, pessoas e frota.
- CRUD de pessoas: cadastrar, consultar, editar e excluir.
- CRUD de caminhões: cadastrar, consultar, editar e excluir.
- CRUD de rotas/viagens: cadastrar, consultar, editar e excluir.
- Busca nas listagens e exportação CSV.
- Layout responsivo para computador e celular.
- Cadastro e login com Supabase Auth quando as credenciais estiverem configuradas.
- Segurança no banco com Row Level Security (RLS), limitando os registros ao usuário autenticado.
- Modo demonstração local, com dados fictícios salvos no próprio navegador, para testar a interface antes de conectar o Supabase.

> **Importante:** o modo demonstração não envia os registros para a internet. Para salvar dados no banco real, configure o Supabase seguindo as etapas abaixo.

---

# PASSO A PASSO NO WINDOWS

## 1. Preparar o computador

1. Instale o **Node.js LTS** pelo site oficial: https://nodejs.org/ .
2. Instale o **Visual Studio Code**: https://code.visualstudio.com/ .
3. Extraia a pasta `rota-forte` do arquivo ZIP para um local fácil de encontrar, por exemplo `Documentos`.
4. Abra o Visual Studio Code.
5. Clique em **File (Arquivo) > Open Folder (Abrir pasta)** e selecione a pasta `rota-forte`.

## 2. Instalar as dependências e abrir o sistema

No VS Code, clique em **Terminal > New Terminal (Novo Terminal)**. Confira se o terminal está dentro da pasta `rota-forte` e execute:

```bash
npm install
```

Quando terminar, execute:

```bash
npm run dev
```

O terminal mostrará um endereço local, normalmente `http://localhost:5173`. Segure `Ctrl` e clique no endereço ou copie-o para o Chrome.

Enquanto o projeto estiver sem as chaves do Supabase, ele abrirá em **Modo demonstração**. Teste o menu Pessoas, Caminhões e Rotas e experimente cadastrar, editar e excluir registros.

Para parar o servidor local, volte ao terminal e pressione `Ctrl + C`.

## 3. Criar o banco de dados no Supabase

1. Acesse https://supabase.com/ e entre na sua conta (ou crie uma conta).
2. Clique em **New project**.
3. Escolha a organização, dê o nome `rota-forte`, crie uma senha forte para o banco e escolha a região mais próxima disponível.
4. Aguarde o projeto terminar de provisionar.
5. No menu lateral do Supabase, abra **SQL Editor**.
6. Clique em **New query**.
7. No VS Code, abra `supabase/estrutura.sql`, copie TODO o conteúdo e cole na consulta do SQL Editor.
8. Clique em **Run**.
9. Confira se aparece a confirmação de execução sem erros. O script cria as tabelas `pessoas`, `caminhoes` e `rotas`, ativa RLS e cria as políticas de segurança.

**Execute o SQL uma vez por projeto Supabase.** O script foi preparado para poder ser executado novamente sem duplicar as políticas.

## 4. Conectar React ao Supabase

1. No painel do Supabase, abra **Project Overview** ou o botão **Connect**.
2. Copie o **Project URL**.
3. Copie a chave **Publishable** (ela pode aparecer como `sb_publishable_...`).
4. No VS Code, localize o arquivo `.env.example` na raiz do projeto.
5. Faça uma cópia dele e renomeie a cópia exatamente para `.env.local`.
6. Abra `.env.local` e substitua os valores de exemplo:

```env
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sua_chave_publishable
```

Use os valores verdadeiros copiados do SEU projeto Supabase, sem remover as aspas? **Não coloque aspas** e não deixe espaços antes ou depois do sinal `=`.

7. Salve o arquivo.
8. Se o servidor estiver rodando, pare com `Ctrl + C` e rode novamente:

```bash
npm run dev
```

Agora a aplicação deverá mostrar a tela de login/cadastro em vez do modo demonstração.

### Segurança da chave

Use somente a chave **Publishable** no arquivo `.env.local`. Nunca coloque `service_role`, `secret key`, senha do banco ou senha pessoal no código. As variáveis `VITE_` são incluídas no código entregue ao navegador; a proteção dos dados depende das políticas RLS do SQL.

## 5. Criar sua conta no sistema

1. Com o projeto aberto no navegador, clique em **Cadastre-se**.
2. Informe seu e-mail e crie uma senha com pelo menos 6 caracteres.
3. Caso o Supabase solicite confirmação por e-mail, abra sua caixa de entrada e confirme o cadastro.
4. Volte ao sistema e faça login.
5. Cadastre primeiro algumas pessoas do tipo **Motorista** e alguns caminhões. Depois, ao criar uma rota, poderá selecioná-los nos campos correspondentes.

Se o link de confirmação do e-mail não retornar ao endereço certo depois da publicação, configure no Supabase em **Authentication > URL Configuration** o endereço principal do site na Vercel e acrescente também o endereço local `http://localhost:5173` às Redirect URLs.

## 6. Conferir a compilação do projeto

Antes de enviar o projeto ao GitHub, pare o servidor e execute:

```bash
npm run build
```

Se tudo estiver certo, o Vite criará a pasta `dist` sem erros.

## 7. Enviar o projeto para o GitHub

1. Acesse https://github.com/ e entre na sua conta.
2. Clique no sinal **+** no canto superior direito e escolha **New repository**.
3. Dê o nome `rota-forte`.
4. Escolha **Public** ou **Private**, conforme a orientação do professor.
5. Clique em **Create repository**.
6. Na página do repositório, use **Add file > Upload files**.
7. Abra a pasta `rota-forte` no computador e envie o conteúdo do projeto.
8. **Não envie** a pasta `node_modules`, a pasta `dist` nem o arquivo `.env.local`. O arquivo `.gitignore` já está preparado para ignorar esses itens quando Git for usado pelo terminal.
9. Clique em **Commit changes** para salvar os arquivos no GitHub.

Confira se `src`, `supabase`, `index.html`, `package.json`, `package-lock.json` (se já foi criado), `LEIA-ME.md`, `.gitignore` e `.env.example` estão no repositório.

## 8. Publicar na Vercel

1. Acesse https://vercel.com/ e entre ou crie sua conta.
2. Conecte a conta do GitHub, se solicitado.
3. Clique em **Add New > Project**.
4. Escolha o repositório `rota-forte` e clique em **Import**.
5. Confirme as configurações: Framework Preset `Vite`, Build Command `npm run build` e Output Directory `dist`.
6. Antes de fazer o deploy, abra **Environment Variables** e adicione:
   - `VITE_SUPABASE_URL` = a URL do seu projeto Supabase.
   - `VITE_SUPABASE_PUBLISHABLE_KEY` = sua chave Publishable do Supabase.
7. Clique em **Deploy** e aguarde a publicação.
8. Ao terminar, clique em **Visit** para abrir o endereço público do site.

Se você já publicou e só depois adicionou ou mudou uma variável de ambiente, faça um novo deploy para a alteração entrar em vigor.

## 9. Teste final antes de entregar

- [ ] O endereço da Vercel abre sem erro.
- [ ] É possível criar uma conta e entrar.
- [ ] O cadastro de pessoas funciona.
- [ ] É possível consultar, editar e excluir uma pessoa.
- [ ] O cadastro de caminhões funciona.
- [ ] É possível consultar, editar e excluir um caminhão.
- [ ] É possível criar uma rota, selecionar motorista e caminhão.
- [ ] É possível editar o status de uma viagem e excluir uma rota.
- [ ] A exportação CSV funciona.
- [ ] Os dados continuam no sistema depois de atualizar a página.

---

# Como o projeto se relaciona com a aula

| Parte demonstrada na aula | Aplicação no Rota Forte |
|---|---|
| Prompt melhorado | `PROMPT-DO-PROJETO.txt` |
| Visual Studio Code | Pasta do projeto React + Vite |
| HTML/CSS/JavaScript | `index.html`, `src/main.jsx`, `src/App.jsx`, `src/styles.css` |
| Banco Supabase | `supabase/estrutura.sql` |
| Conexão Supabase | `src/lib/supabaseClient.js` e `.env.local` |
| GitHub | Repositório com os arquivos do projeto |
| Vercel | Deploy do projeto React |
| CRUD | Pessoas, caminhões e rotas: criar, consultar, editar e excluir |

## Estrutura principal de arquivos

```text
rota-forte/
├── index.html
├── package.json
├── .env.example
├── .gitignore
├── PROMPT-DO-PROJETO.txt
├── LEIA-ME.md
├── supabase/
│   └── estrutura.sql
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── styles.css
    └── lib/
        ├── supabaseClient.js
        └── dataApi.js
```

## Referências oficiais

- Supabase com React: https://supabase.com/docs/guides/getting-started/quickstarts/reactjs
- Supabase Auth com React: https://supabase.com/docs/guides/auth/quickstarts/react
- Segurança RLS: https://supabase.com/docs/guides/database/postgres/row-level-security
- Deploy React na Vercel: https://vercel.com/kb/guide/deploying-react-with-vercel
