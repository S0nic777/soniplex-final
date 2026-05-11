import axios, { AxiosInstance } from 'axios';

export class LidarrClient {
  private client: AxiosInstance;

  constructor(baseUrl: string, apiKey: string) {
    if (!apiKey) {
      throw new Error('LIDARR_API_KEY is not configured');
    }
    this.client = axios.create({
      baseURL: `${baseUrl.replace(/\/$/, '')}/api/v1`,
      params: { apikey: apiKey },
    });
  }

  async getArtists() {
    const response = await this.client.get('/artist');
    return response.data;
  }

  async searchArtist(query: string) {
    const response = await this.client.get('/artist/lookup', {
      params: { term: query },
    });
    return response.data;
  }

  async addArtist(artist: any) {
    const response = await this.client.post('/artist', artist);
    return response.data;
  }

  async getAlbums(artistId: number) {
    const response = await this.client.get('/album', {
      params: { artistId },
    });
    return response.data;
  }

  async getDownloadQueue() {
    const response = await this.client.get('/queue');
    return response.data;
  }
}
