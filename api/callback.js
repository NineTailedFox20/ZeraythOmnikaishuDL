import { exchangeCode, getRedirectUri } from './_spotify.js';

export default async function (req, res) {
  const baseUrl = `https://${req.headers.host}`;
  const requestUrl = new URL(req.url || '', baseUrl);
  const error = requestUrl.searchParams.get('error');

  if (error) {
    res.writeHead(302, { Location: `/?error=${encodeURIComponent(error)}` });
    res.end();
    return;
  }

  const code = requestUrl.searchParams.get('code');
  if (!code) {
    res.writeHead(302, { Location: '/?error=missing_code' });
    res.end();
    return;
  }

  try {
    const redirectUri = getRedirectUri(req);
    const tokenData = await exchangeCode(code, redirectUri);

    if (!tokenData.refresh_token) {
      throw new Error('Não foi possível obter o refresh token.');
    }

    const secure = process.env.NODE_ENV === 'production';
    const cookieParts = [
      `refresh_token=${encodeURIComponent(tokenData.refresh_token)}`,
      'HttpOnly',
      'SameSite=Lax',
      'Path=/',
      'Max-Age=2592000',
    ];

    if (secure) {
      cookieParts.push('Secure');
    }

    res.writeHead(302, {
      Location: '/?success=1',
      'Set-Cookie': cookieParts.join('; '),
    });
    res.end();
  } catch (err) {
    const message = encodeURIComponent(err.message.slice(0, 180));
    res.writeHead(302, { Location: `/?error=${message}` });
    res.end();
  }
}
