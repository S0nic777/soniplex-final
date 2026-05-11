import axios, { AxiosInstance } from 'axios';

export class JellyseerrClient {
  private client: AxiosInstance;

  constructor(baseUrl: string, apiKey: string) {
    this.client = axios.create({
      baseURL: `${baseUrl.replace(/\/$/, '')}/api/v1`,
      headers: { 'X-Api-Key': apiKey },
    });
  }

  async searchMulti(query: string) {
    const response = await this.client.get('/search', {
      params: { query },
    });
    return response.data;
  }

  async getRequests(params: any = {}) {
    const response = await this.client.get('/request', { params });
    return response.data;
  }

  async requestMovie(tmdbId: number) {
    const response = await this.client.post('/request', {
      mediaType: 'movie',
      mediaId: tmdbId,
    });
    return response.data;
  }

  async requestShow(tvdbId: number) {
    const response = await this.client.post('/request', {
      mediaType: 'tv',
      mediaId: tvdbId,
    });
    return response.data;
  }

  async getMediaStatus(tmdbId: number, mediaType: 'movie' | 'tv') {
    const response = await this.client.get(`/${mediaType}/${tmdbId}`);
    return response.data;
  }

  async getMovieDetails(tmdbId: number) {
    const response = await this.client.get(`/movie/${tmdbId}`);
    return response.data;
  }

  async getShowDetails(tmdbId: number) {
    const response = await this.client.get(`/tv/${tmdbId}`);
    return response.data;
  }

  async getTrending() {
    const response = await this.client.get('/discover/trending');
    return response.data.results;
  }

  async getTrendingAnimes() {
    // Trending with anime keyword or specific genres if supported by Jellyseerr
    const response = await this.client.get('/discover/trending');
    return response.data.results; 
  }
}
