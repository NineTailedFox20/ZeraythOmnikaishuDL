import { getRedirectUri } from './_spotify.js';

export default function (req, res) {
  const redirectUri = getRedirectUri(req);
  const scope = [
    'user-read-private',
    'user-read-email',
    'playlist-read-private',
    'playlist-read-collaborative',
  ].join(' ');

  const authUrl = new URL('https://accounts.spotify.com/authorize');
  authUrl.searchParams.set('client_id', process.env.SPOTIFY_CLIENT_ID || '');
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('redirect_uri', redirectUri);
  authUrl.searchParams.set('scope', scope);
  authUrl.searchParams.set('show_dialog', 'true');
  authUrl.searchParams.set('state', 'spotify-pro-session');

  res.writeHead(302, { Location: authUrl.toString() });
  res.end();
}
