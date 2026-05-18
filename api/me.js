import { spotifyRequest } from './_spotify.js';

export default async function (req, res) {
  try {
    const profile = await spotifyRequest(req, 'v1/me');
    const result = {
      id: profile.id,
      display_name: profile.display_name,
      email: profile.email,
      image: profile.images?.[0]?.url || '',
      country: profile.country || '',
    };
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(result));
  } catch (err) {
    res.statusCode = 401;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: err.message }));
  }
}
