export default function (req, res) {
  const secure = process.env.NODE_ENV === 'production';
  const cookieParts = [
    'refresh_token=deleted',
    'HttpOnly',
    'SameSite=Lax',
    'Path=/',
    'Max-Age=0',
  ];

  if (secure) {
    cookieParts.push('Secure');
  }

  res.writeHead(302, {
    Location: '/',
    'Set-Cookie': cookieParts.join('; '),
  });
  res.end();
}
