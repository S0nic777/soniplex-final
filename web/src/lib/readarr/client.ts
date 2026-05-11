import axios, { AxiosInstance } from 'axios';

export class ReadarrClient {
  private client: AxiosInstance;

  constructor(baseUrl: string, apiKey: string) {
    if (!apiKey) {
      throw new Error('READARR_API_KEY is not configured');
    }
    this.client = axios.create({
      baseURL: `${baseUrl.replace(/\/$/, '')}/api/v1`,
      params: { apikey: apiKey },
    });
  }

  async getBooks() {
    const response = await this.client.get('/book');
    return response.data;
  }

  async searchBook(query: string) {
    const response = await this.client.get('/book/lookup', {
      params: { term: query },
    });
    return response.data;
  }

  async addBook(book: any) {
    const response = await this.client.post('/book', book);
    return response.data;
  }

  async getDownloadQueue() {
    const response = await this.client.get('/queue');
    return response.data;
  }

  async deleteBook(bookId: number, deleteFiles: boolean = false) {
    const response = await this.client.delete(`/book/${bookId}`, {
      params: { deleteFiles },
    });
    return response.data;
  }
}
