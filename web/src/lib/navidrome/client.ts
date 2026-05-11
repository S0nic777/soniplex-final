import axios, { AxiosInstance } from 'axios';
import md5 from 'md5';

export class NavidromeClient {
  private client: AxiosInstance;

  constructor(private baseUrl: string, private user: string, private pass: string) {
    if (!user || !pass) {
      throw new Error('NAVIDROME_USER or NAVIDROME_PASSWORD is not configured');
    }
    this.client = axios.create({
      baseURL: `${baseUrl.replace(/\/$/, '')}/rest`,
      params: this.getAuthParams(),
    });
  }

  private getAuthParams() {
    const salt = Math.random().toString(36).substring(2);
    const token = md5(this.pass + salt);
    return {
      u: this.user,
      t: token,
      s: salt,
      v: '1.16.1',
      c: 'soniplex',
      f: 'json',
    };
  }

  async getArtists() {
    const response = await this.client.get('/getArtists');
    return response.data['subsonic-response']?.artists?.index;
  }

  async getArtist(artistId: string) {
    const response = await this.client.get('/getArtist', {
      params: { id: artistId },
    });
    return response.data['subsonic-response']?.artist;
  }

  async getAlbum(albumId: string) {
    const response = await this.client.get('/getAlbum', {
      params: { id: albumId },
    });
    return response.data['subsonic-response']?.album;
  }

  async getAlbumList(type: string = 'newest', size: number = 10) {
    const response = await this.client.get('/getAlbumList', {
      params: { type, size },
    });
    return response.data['subsonic-response']?.albumList?.album;
  }

  async search(query: string) {
    const response = await this.client.get('/search3', {
      params: { query },
    });
    return response.data['subsonic-response']?.searchResult3;
  }

  getStreamUrl(songId: string) {
    const auth = this.getAuthParams();
    return `${this.baseUrl}/rest/stream?id=${songId}&u=${auth.u}&t=${auth.t}&s=${auth.s}&v=${auth.v}&c=${auth.c}`;
  }

  getCoverArtUrl(coverId: string) {
    const auth = this.getAuthParams();
    return `${this.baseUrl}/rest/getCoverArt?id=${coverId}&u=${auth.u}&t=${auth.t}&s=${auth.s}&v=${auth.v}&c=${auth.c}`;
  }

  async scrobble(songId: string) {
    const response = await this.client.get('/scrobble', {
      params: { id: songId, submission: true },
    });
    return response.data['subsonic-response'];
  }

  async star(id: string, type: 'artist' | 'album' | 'song') {
    const endpoint = '/star';
    const params: any = {};
    if (type === 'artist') params.artistId = id;
    if (type === 'album') params.albumId = id;
    if (type === 'song') params.id = id;
    const response = await this.client.get(endpoint, { params });
    return response.data['subsonic-response'];
  }

  async unstar(id: string, type: 'artist' | 'album' | 'song') {
    const endpoint = '/unstar';
    const params: any = {};
    if (type === 'artist') params.artistId = id;
    if (type === 'album') params.albumId = id;
    if (type === 'song') params.id = id;
    const response = await this.client.get(endpoint, { params });
    return response.data['subsonic-response'];
  }
}
