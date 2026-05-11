import axios, { AxiosInstance } from 'axios';

export class AudiobookshelfClient {
  private client: AxiosInstance;

  constructor(private baseUrl: string, private apiKey: string) {
    if (!apiKey) {
      throw new Error('AUDIOBOOKSHELF_API_KEY is not configured');
    }
    this.client = axios.create({
      baseURL: `${baseUrl.replace(/\/$/, '')}/api`,
      headers: { Authorization: `Bearer ${apiKey}` },
    });
  }

  async getLibraries() {
    const response = await this.client.get('/libraries');
    return response.data;
  }

  async getLibraryItems(libraryId: string, page: number = 0, limit: number = 20) {
    const response = await this.client.get(`/libraries/${libraryId}/items`, {
      params: { page, limit },
    });
    return response.data;
  }

  async getItem(itemId: string) {
    const response = await this.client.get(`/items/${itemId}`);
    return response.data;
  }

  async getRecentlyAdded(libraryId: string, limit: number = 10) {
    const response = await this.client.get(`/libraries/${libraryId}/items`, {
      params: { limit, sort: 'addedAt', desc: 1 },
    });
    return response.data;
  }

  async searchItems(query: string) {
    const response = await this.client.get('/search', {
      params: { q: query },
    });
    return response.data;
  }

  getStreamUrl(itemId: string, token: string) {
    return `${this.baseUrl}/api/items/${itemId}/play?token=${token}`;
  }

  async getUserProgress(itemId: string) {
    const response = await this.client.get(`/me/progress/${itemId}`);
    return response.data;
  }

  async updateProgress(itemId: string, currentTime: number, duration: number) {
    const response = await this.client.patch(`/me/progress/${itemId}`, {
      currentTime,
      duration,
      isFinished: currentTime >= duration,
    });
    return response.data;
  }
}
