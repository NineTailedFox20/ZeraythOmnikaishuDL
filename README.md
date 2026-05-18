# Spotify Playlist Browser

Projeto legal e pronto para Vercel que usa a API oficial do Spotify para mostrar playlists, faixas e prévias.

## O que inclui

- login via Spotify OAuth
- exibição de perfil do usuário
- navegação de playlists privadas e públicas
- visualização das faixas de cada playlist
- previews de áudio (quando disponíveis)
- rotas serverless em `api/` para autenticação e chamadas à API Spotify

## Como configurar

1. Crie um aplicativo em https://developer.spotify.com/dashboard/applications
2. Configure o Redirect URI para `https://<seu-domínio>.vercel.app/api/callback` ou `http://localhost:3000/api/callback` durante o desenvolvimento
3. No painel do Vercel, adicione as variáveis de ambiente:
   - `SPOTIFY_CLIENT_ID`
   - `SPOTIFY_CLIENT_SECRET`
   - `SPOTIFY_REDIRECT_URI`
4. Importe ou conecte este repositório no Vercel
5. Faça deploy ou rode `vercel dev` localmente

## Estrutura do projeto

- `index.html` — interface principal
- `style.css` — design limpo e profissional
- `main.js` — lógica frontend
- `api/` — autenticação e proxy para Spotify
- `vercel.json` — runtime Node.js para serverless

## Importante

Este projeto não baixa músicas. Ele consome a API oficial do Spotify para mostrar dados de playlists e faixas de maneira legal.
