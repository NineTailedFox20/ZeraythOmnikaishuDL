import { spotifyRequest } from './_spotify.js';

export default async function (req, res) {
  try {
    const data = await spotifyRequest(req, 'v1/me/playlists', { limit: '50' });
    const playlists = data.items.map((item) => ({
      id: item.id,
      name: item.name,
      description: item.description || '',
      owner: item.owner?.display_name || '',
      tracks: item.tracks?.total || 0,
      image: item.images?.[0]?.url || '',
    }));

    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ playlists }));
  } catch (err) {
    res.statusCode = 401;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: err.message }));
  }
}
