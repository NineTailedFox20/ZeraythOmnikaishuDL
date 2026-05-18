const CLIENT_ID = process.env.SPOTIFY_CLIENT_ID;
const CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET;
const REDIRECT_URI = process.env.SPOTIFY_REDIRECT_URI;
const TOKEN_URL = 'https://accounts.spotify.com/api/token';
const API_ORIGIN = 'https://api.spotify.com';

function getRedirectUri(req) {
  if (REDIRECT_URI) {
    return REDIRECT_URI;
  }

  const host = req.headers.host || 'localhost:3000';
  const protocol = req.headers['x-forwarded-proto'] || 'https';
  return `${protocol}://${host}/api/callback`;
}

function parseCookies(req) {
  const raw = req.headers.cookie || '';
  return Object.fromEntries(
    raw
      .split(';')
      .map((item) => item.trim().split('='))
      .filter(([key, value]) => key && value)
      .map(([key, value]) => [decodeURIComponent(key), decodeURIComponent(value)])
  );
}

function basicAuthHeader() {
  if (!CLIENT_ID || !CLIENT_SECRET) {
    throw new Error('SPOTIFY_CLIENT_ID ou SPOTIFY_CLIENT_SECRET não configurado');
  }
  return `Basic ${Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64')}`;
}

export async function exchangeCode(code, redirectUri) {
  const payload = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    redirect_uri: redirectUri,
  });

  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: {
      Authorization: basicAuthHeader(),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: payload,
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Falha ao obter token: ${body}`);
  }

  return response.json();
}

export async function refreshAccessToken(refreshToken) {
  const payload = new URLSearchParams({
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
  });

  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: {
      Authorization: basicAuthHeader(),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: payload,
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Falha ao renovar token: ${body}`);
  }

  return response.json();
}

export function getRefreshToken(req) {
  const cookies = parseCookies(req);
  return cookies.refresh_token;
}

export async function spotifyRequest(req, path, params = {}) {
  const refreshToken = getRefreshToken(req);
  if (!refreshToken) {
    throw new Error('Sessão expirada. Faça login novamente.');
  }

  const tokenData = await refreshAccessToken(refreshToken);
  if (!tokenData.access_token) {
    throw new Error('Não foi possível obter access token.');
  }

  const url = new URL(`${API_ORIGIN}/${path}`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      url.searchParams.set(key, String(value));
    }
  });

  const response = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${tokenData.access_token}`,
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Spotify API error (${response.status}): ${body}`);
  }

  return response.json();
}

export { getRedirectUri };
