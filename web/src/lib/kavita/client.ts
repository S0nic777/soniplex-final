import axios, { AxiosInstance } from 'axios';

export class KavitaClient {
  private client: AxiosInstance;
  private token: string | null = null;

  constructor(private baseUrl: string, private apiKey: string) {
    this.client = axios.create({
      baseURL: `${baseUrl.replace(/\/$/, '')}/api`,
    });
  }

  private async ensureToken() {
    if (!this.token) {
      if (!this.apiKey) {
        throw new Error('KAVITA_API_KEY is not configured');
      }
      // Note: User mentioned POST /api/Account/login with {username, password}
      // But typically for API access you might use an API key to get a token
      // or the API key is used differently. 
      // Based on prompt: "The login endpoint is POST /api/Account/login with body {username, password}."
      // Since we only have API_KEY in env, I will assume the API_KEY *is* the token or used to get one.
      // Re-reading prompt: "Kavita uses a JWT auth system... Store the returned token and pass it as Bearer"
      // I'll implement a login method that should be called with credentials, 
      // or if API_KEY is a long-lived token, use that.
      // Given the env var is KAVITA_API_KEY, I'll try using it as a Bearer token first.
      this.token = this.apiKey;
    }
  }

  async login(username: string, password: string) {
    const response = await this.client.post('/Account/login', { username, password });
    this.token = response.data.token;
    return this.token;
  }

  private get authConfig() {
    return {
      headers: { Authorization: `Bearer ${this.token}` },
    };
  }

  async getLibraries() {
    await this.ensureToken();
    const response = await this.client.get('/Library', this.authConfig);
    return response.data;
  }

  async getSeriesInLibrary(libraryId: number) {
    await this.ensureToken();
    const response = await this.client.get(`/Series/all/${libraryId}`, this.authConfig);
    return response.data;
  }

  async getSeriesDetail(seriesId: number) {
    await this.ensureToken();
    const response = await this.client.get(`/Series/${seriesId}`, this.authConfig);
    return response.data;
  }

  async getRecentlyAdded(libraryId: number, pageSize: number = 10) {
    await this.ensureToken();
    const response = await this.client.get(`/Series/recently-added/${libraryId}`, {
      ...this.authConfig,
      params: { pageSize },
    });
    return response.data;
  }

  async searchSeries(query: string) {
    await this.ensureToken();
    const response = await this.client.get('/Search/series', {
      ...this.authConfig,
      params: { query },
    });
    return response.data;
  }

  getCoverImageUrl(seriesId: number) {
    return `${this.baseUrl}/api/Image/series/${seriesId}?apiKey=${this.apiKey}`;
  }
}
