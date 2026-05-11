import axios, { AxiosInstance } from 'axios';

export class ProwlarrClient {
  private client: AxiosInstance;

  constructor(baseUrl: string, apiKey: string) {
    this.client = axios.create({
      baseURL: `${baseUrl.replace(/\/$/, '')}/api/v1`,
      params: { apikey: apiKey },
    });
  }

  async search(query: string, categoryId?: number[]) {
    const params: any = { query };
    if (categoryId && categoryId.length > 0) {
      params.categories = categoryId.join(',');
    }
    
    const response = await this.client.get('/search', { params });
    return response.data;
  }
}
