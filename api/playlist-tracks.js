import { spotifyRequest } from './_spotify.js';

export default async function (req, res) {
  try {
    const baseUrl = `https://${req.headers.host}`;
    const requestUrl = new URL(req.url || '', baseUrl);
    const playlistId = requestUrl.searchParams.get('playlist_id');

    if (!playlistId) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'playlist_id é obrigatório' }));
      return;
    }

    const data = await spotifyRequest(req, `v1/playlists/${encodeURIComponent(playlistId)}/tracks`, {
      limit: '100',
      fields: 'items(track(name,preview_url,album(name,images),artists(name)))',
    });

    const tracks = data.items.map((item) => ({
      name: item.track.name,
      preview_url: item.track.preview_url,
      album_name: item.track.album.name,
      album_image: item.track.album.images?.[0]?.url || '',
      artists: item.track.artists.map((artist) => artist.name).join(', '),
    }));

    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ tracks }));
  } catch (err) {
    res.statusCode = 401;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: err.message }));
  }
}
