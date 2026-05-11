import axios, { AxiosInstance } from 'axios';

export class SonarrClient {
  private client: AxiosInstance;

  constructor(baseUrl: string, apiKey: string) {
    this.client = axios.create({
      baseURL: `${baseUrl.replace(/\/$/, '')}/api/v3`,
      params: { apikey: apiKey },
    });
  }

  async getSeries() {
    const response = await this.client.get('/series');
    return response.data;
  }

  async searchSeries(query: string) {
    const response = await this.client.get('/series/lookup', {
      params: { term: query },
    });
    return response.data;
  }

  async addSeries(tvdbId: number, qualityProfileId: number, rootFolderPath: string) {
    const response = await this.client.post('/series', {
      tvdbId,
      qualityProfileId,
      rootFolderPath,
      monitored: true,
      addOptions: { searchForMissingEpisodes: true },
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
