import axios, { AxiosInstance } from 'axios';

export class RadarrClient {
  private client: AxiosInstance;

  constructor(baseUrl: string, apiKey: string) {
    this.client = axios.create({
      baseURL: `${baseUrl.replace(/\/$/, '')}/api/v3`,
      params: { apikey: apiKey },
    });
  }

  async getMovies() {
    const response = await this.client.get('/movie');
    return response.data;
  }

  async searchMovie(query: string) {
    const response = await this.client.get('/movie/lookup', {
      params: { term: query },
    });
    return response.data;
  }

  async addMovie(tmdbId: number, qualityProfileId: number, rootFolderPath: string) {
    const response = await this.client.post('/movie', {
      tmdbId,
      qualityProfileId,
      rootFolderPath,
      monitored: true,
      addOptions: { searchForMovie: true },
    });
    return response.data;
  }

  async getQualityProfiles() {
    const response = await this.client.get('/qualityProfile');
    return response.data;
  }

  async getRootFolders() {
    const response = await this.client.get('/rootFolder');
    return response.data;
  }

  async getDownloadQueue() {
    const response = await this.client.get('/queue');
    return response.data;
  }
}
