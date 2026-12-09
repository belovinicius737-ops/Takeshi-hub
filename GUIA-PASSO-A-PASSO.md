# Takeshi Hub — guia passo a passo

## 0. O que você tem
- Site: index.html, style.css, app.js, api/members.json, uploads/
- Bot: bot/hubDb.js, bot/portfolio.js, bot/portfolio-secao.js

## 1. Ver o site no celular (teste)
No Termux:
    pkg install python -y
    cd ~/takeshi-hub && python -m http.server 8080
Abra http://localhost:8080 no navegador. Pare com CTRL+C.

## 2. Instalar os comandos no bot
    cd ~ && unzip -o ~/storage/downloads/takeshi-hub.zip
    mkdir -p ~/takeshi-bot/src/commands/member/hub
    cp ~/takeshi-hub/bot/hubDb.js ~/takeshi-bot/src/utils/
    cp ~/takeshi-hub/bot/portfolio.js ~/takeshi-hub/bot/portfolio-secao.js ~/takeshi-bot/src/commands/member/hub/
Reinicie o bot (CTRL+C e bash iniciar.sh).

## 3. Colocar o site no ar (GitHub Pages)
1. Crie conta e um repositório PÚBLICO chamado takeshi-hub em github.com.
2. Envie os arquivos da pasta takeshi-hub (pode arrastar pelo navegador: Add file > Upload files).
3. Settings > Pages > Source: Deploy from a branch > main > / (root) > Save.
4. Em 1-2 minutos o site abre em https://SEUUSUARIO.github.io/takeshi-hub
(Netlify: app.netlify.com > Add new site > Deploy manually > arraste a pasta.)

## 4. Deixar o bot publicar sozinho
1. GitHub > Settings > Developer settings > Personal access tokens > Fine-grained > Generate.
   Repositório: só o takeshi-hub. Permissão: Contents = Read and write.
2. No Termux:
    echo 'export GH_TOKEN=COLE_O_TOKEN' >> ~/.bashrc
    echo 'export GH_REPO=SEUUSUARIO/takeshi-hub' >> ~/.bashrc
    echo 'export HUB_URL=https://SEUUSUARIO.github.io/takeshi-hub' >> ~/.bashrc
    source ~/.bashrc
3. Inicie o bot NA MESMA sessão. Nunca poste o token em grupo.

## 5. Seu link do grupo
Abra app.js e troque COLE-SEU-LINK-AQUI em CFG.group pelo código do convite.

## 6. Criar seu portfólio
Opção fácil: abra o site > Criar meu portfólio > preencha > copie os comandos.
No grupo, RESPONDA uma foto com o comando /portfolio gerado. Depois cole cada /portfolio-secao.
Temas: red, vinho, glass, noir, neon, paper, ouro
Layouts: banner, bento, poster, terminal, story
Efeitos: eyes, stars, rain, none

## 7. Mudar o visual
Botão "Visual" no site: tema, cor, layout e efeito (só para você).
Para valer para todos, mude theme/layout/fx do membro.

## 8. Problemas comuns
- Comando não aparece: confira a pasta hub e reinicie o bot.
- "Salvei no celular, falhou publicar": token sem permissão Contents, ou GH_REPO errado.
- Site vazio: abra por servidor (Pages/Netlify), nunca direto do arquivo.
- Apague os membros "exemplo-*" do api/members.json quando for ao ar.
