# Terceiro Projeto – Desenvolvimento de Software em Nuvem (guia passo a passo)

Arquitetura: Navegador -> VM Front (nginx, porta 80) -> VM Back (Node, porta 3000) -> Supabase

Etapas: 1 Supabase | 2 Testar no PC | 3 GitHub | 4 Criar 2 VMs na AWS | 5 Back end na VM 1 | 6 Front end na VM 2 | 7 Teste final

SEGURANCA: nunca tire print com a chave visivel, nunca cole a chave em chat, nunca suba o .env pro GitHub.
Se a chave vazar: Supabase -> API Keys -> New secret key e delete a antiga.

## Etapa 1: Supabase
1. supabase.com -> New project (nome produtos-db, senha anotada, regiao South America).
2. SQL Editor -> New query -> cole database/schema.sql -> Run.
3. Se aparecer "Potential issue detected", clique em "Run and enable RLS".
4. Table Editor -> produtos: devem aparecer Teclado e Mouse.
5. Project Settings: copie a Project URL (https://xxxxx.supabase.co, SEM /rest/v1) e a Secret key (sb_secret_...).

## Etapa 2: Testar no PC
1. Instale o Node.js LTS (nodejs.org). Confira: node -v
2. Extraia o zip (botao direito -> Extrair tudo).
3. Abra o terminal DENTRO da pasta backend (barra de endereco -> digite cmd -> Enter).
4. npm install
5. Crie o .env (rode o copy UMA vez so):
   copy .env.example .env
   notepad .env
   SUPABASE_URL=https://xxxxx.supabase.co
   SUPABASE_KEY=sb_secret_SUA_CHAVE
   PORT=3000
6. npm start  -> "API rodando na porta 3000" (deixe aberto)
7. Abra http://localhost:3000/produtos -> JSON com Teclado e Mouse.
8. Abra frontend/index.html e teste: listar, cadastrar (com descricao), editar, buscar por ID, deletar.

Erros comuns:
- fetch failed -> URL do .env errada/com texto de exemplo
- Invalid path specified -> URL com /rest/v1 ou barra no final
- Invalid API key -> chave errada ou com espaco
- package.json not found -> terminal nao esta na pasta backend

## Etapa 3: GitHub
1. Instale o Git (git-scm.com/download/win), feche e abra o terminal. Confira: git --version
2. git config --global user.name "Seu Nome"
   git config --global user.email "email_do_github"
3. GitHub -> New repository: projeto3-produtos, Public, SEM README.
4. Terminal na pasta raiz (terceiro-projeto):
   git init
   git add .
   git status      <- NAO pode aparecer .env, node_modules ou arquivos com chave (ex.: api.txt)
   (se aparecer: git rm --cached caminho/do/arquivo)
5. git commit -m "projeto 3 - CRUD produtos"
   git branch -M main
   git remote add origin https://github.com/SEU_USUARIO/projeto3-produtos.git
   git push -u origin main      (se recusar por causa do README: adicione --force)
6. Confira no GitHub: backend, frontend, database, GUIA.md (e SEM .env).

## Etapa 4: Criar as 2 VMs na AWS (EC2 -> Launch instance)
VM 1 (backend-produtos): Ubuntu 24.04, t2/t3.micro, regras de entrada: SSH 22 e Custom TCP 3000.
VM 2 (frontend-produtos): Ubuntu 24.04, t2/t3.micro, regras de entrada: SSH 22 e HTTP 80.
Origem das portas: 0.0.0.0/0. Anote o IP publico de cada uma.
Recomendado: Elastic IP em cada VM (EC2 -> Elastic IPs -> Allocate -> Associate).
Para entrar: selecione a instancia -> Connect -> EC2 Instance Connect -> Connect.

## Etapa 5: Back end na VM 1
sudo apt update
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs git
git clone https://github.com/SEU_USUARIO/projeto3-produtos.git
cd projeto3-produtos/backend
npm install
cp .env.example .env
nano .env          (preencha URL e chave; Ctrl+O, Enter, Ctrl+X)
sudo npm i -g pm2
pm2 start server.js --name api
pm2 save
pm2 startup        (rode o comando que ele mostrar)
Teste: http://IP_DA_VM1:3000/produtos

## Etapa 6: Front end na VM 2
sudo apt update
sudo apt install -y nginx git
git clone https://github.com/SEU_USUARIO/projeto3-produtos.git
cd projeto3-produtos/frontend
sed -i "s|http://localhost:3000|http://IP_DA_VM1:3000|" index.html
grep "const API" index.html
sudo cp index.html /var/www/html/index.html
Teste: http://IP_DA_VM2

## Etapa 7: Teste final
Checklist:
- Supabase com a tabela produtos
- VM 1 so com a API e VM 2 so com o front
- 5 rotas funcionando
- Descricao salva no banco (1,0)
- Botao Editar funcionando (1,0)
- Consulta por ID (0,5)
- Visual melhorado (0,5)

Roteiro (3-5 min): tabela no Supabase -> 2 VMs na AWS -> abrir http://IP_DA_VM2 e fazer cadastrar/editar/buscar/deletar -> mostrar o Supabase mudando -> explicar a arquitetura.

Problemas:
- Site abre mas nao lista -> const API errada (refaca o sed e o cp)
- API nao abre pelo IP -> libere a porta 3000 na VM 1
- Site nao abre -> libere a porta 80 e: sudo systemctl status nginx
- API caiu -> pm2 restart api
- Mudou o codigo -> git pull; pm2 restart api (VM 1) ou sudo cp index.html /var/www/html/ (VM 2)
- IP mudou -> use Elastic IP ou refaca o sed com o IP novo
