const loginButton = document.getElementById('loginButton');
const logoutButton = document.getElementById('logoutButton');
const refreshButton = document.getElementById('refreshButton');
const backToPlaylistsButton = document.getElementById('backToPlaylists');
const statusPanel = document.getElementById('statusPanel');
const playlistSection = document.getElementById('playlistSection');
const tracksSection = document.getElementById('tracksSection');
const errorSection = document.getElementById('errorSection');
const playlistGrid = document.getElementById('playlistGrid');
const tracksList = document.getElementById('tracksList');
const profileName = document.getElementById('profileName');
const profileEmail = document.getElementById('profileEmail');
const profileAvatar = document.getElementById('profileAvatar');
const tracksTitle = document.getElementById('tracksTitle');
const playlistDescription = document.getElementById('playlistDescription');
const errorMessage = document.getElementById('errorMessage');

loginButton.addEventListener('click', () => {
  window.location.href = '/api/login';
});
logoutButton.addEventListener('click', async () => {
  await fetch('/api/logout', { method: 'GET' });
  window.location.href = '/';
});
refreshButton.addEventListener('click', init);
backToPlaylistsButton.addEventListener('click', () => {
  tracksSection.classList.add('hidden');
  playlistSection.classList.remove('hidden');
});

async function apiGet(path) {
  const response = await fetch(path, { credentials: 'include' });
  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    const message = errorData?.error || response.statusText || 'Erro na requisição';
    throw new Error(message);
  }
  return response.json();
}

function setSectionVisibility({ profile = false, playlists = false, tracks = false, error = false, refresh = false }) {
  statusPanel.classList.toggle('hidden', !profile);
  playlistSection.classList.toggle('hidden', !playlists);
  tracksSection.classList.toggle('hidden', !tracks);
  errorSection.classList.toggle('hidden', !error);
  refreshButton.classList.toggle('hidden', !refresh);
  loginButton.classList.toggle('hidden', profile);
}

function showError(message) {
  errorMessage.textContent = message;
  setSectionVisibility({ error: true });
}

function showProfile(profile) {
  profileName.textContent = profile.display_name || 'Usuário Spotify';
  profileEmail.textContent = profile.email || '';
  profileAvatar.src = profile.image || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=300&q=80';
  setSectionVisibility({ profile: true, playlists: true, error: false, refresh: true });
}

function clearPlaylists() {
  playlistGrid.innerHTML = '';
}

function clearTracks() {
  tracksList.innerHTML = '';
}

function createPlaylistCard(playlist) {
  const card = document.createElement('article');
  card.className = 'playlist-card';

  const cover = document.createElement('img');
  cover.className = 'playlist-cover';
  cover.src = playlist.image || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=400&q=80';
  cover.alt = playlist.name;

  const info = document.createElement('div');
  info.className = 'playlist-info';

  const title = document.createElement('h3');
  title.textContent = playlist.name;

  const meta = document.createElement('p');
  meta.textContent = `${playlist.tracks} faixas • ${playlist.owner}`;

  const description = document.createElement('p');
  description.textContent = playlist.description || 'Descrição não disponível.';
  description.className = 'muted';

  const button = document.createElement('button');
  button.className = 'button button-secondary small';
  button.textContent = 'Abrir playlist';
  button.addEventListener('click', () => loadPlaylistTracks(playlist));

  info.append(title, meta, description, button);
  card.append(cover, info);
  return card;
}

function createTrackCard(track) {
  const card = document.createElement('article');
  card.className = 'track-card';

  const cover = document.createElement('img');
  cover.className = 'track-cover';
  cover.src = track.album_image || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=300&q=80';
  cover.alt = track.album_name;

  const meta = document.createElement('div');
  meta.className = 'track-meta';

  const title = document.createElement('h3');
  title.textContent = track.name;

  const subtitle = document.createElement('p');
  subtitle.textContent = `${track.artists} • ${track.album_name}`;
  subtitle.className = 'muted';

  meta.append(title, subtitle);

  const player = document.createElement('div');
  player.className = 'track-player';

  if (track.preview_url) {
    const audio = document.createElement('audio');
    audio.controls = true;
    audio.src = track.preview_url;
    player.appendChild(audio);
  } else {
    const label = document.createElement('p');
    label.className = 'muted';
    label.textContent = 'Preview não disponível';
    player.appendChild(label);
  }

  card.append(cover, meta, player);
  return card;
}

async function loadProfile() {
  try {
    const profile = await apiGet('/api/me');
    showProfile(profile);
    return profile;
  } catch (err) {
    showError('Faça login para continuar.');
    return null;
  }
}

async function loadPlaylists() {
  try {
    const data = await apiGet('/api/playlists');
    clearPlaylists();

    if (!data.playlists || data.playlists.length === 0) {
      playlistGrid.innerHTML = '<p class="muted">Nenhuma playlist encontrada. Experimente criar uma no Spotify.</p>';
      return;
    }

    data.playlists.forEach((playlist) => {
      playlistGrid.appendChild(createPlaylistCard(playlist));
    });
  } catch (err) {
    showError(err.message);
  }
}

async function loadPlaylistTracks(playlist) {
  try {
    const data = await apiGet(`/api/playlist-tracks?playlist_id=${encodeURIComponent(playlist.id)}`);
    clearTracks();

    tracksTitle.textContent = playlist.name;
    playlistDescription.textContent = playlist.description || 'Visualizando faixas da playlist selecionada.';

    if (!data.tracks || data.tracks.length === 0) {
      tracksList.innerHTML = '<p class="muted">Nenhuma faixa disponível nesta playlist.</p>';
    } else {
      data.tracks.forEach((track) => {
        tracksList.appendChild(createTrackCard(track));
      });
    }

    playlistSection.classList.add('hidden');
    tracksSection.classList.remove('hidden');
    errorSection.classList.add('hidden');
  } catch (err) {
    showError(err.message);
  }
}

function readQueryError() {
  const params = new URLSearchParams(window.location.search);
  const error = params.get('error');
  if (error) {
    showError(decodeURIComponent(error));
    window.history.replaceState({}, '', window.location.pathname);
  }
}

async function init() {
  errorSection.classList.add('hidden');
  setSectionVisibility({ profile: false, playlists: false, tracks: false, error: false, refresh: false });

  const profile = await loadProfile();
  if (!profile) {
    return;
  }

  readQueryError();
  await loadPlaylists();
}

init();
