import axios, { AxiosInstance } from 'axios';

export class TorrServerClient {
  private client: AxiosInstance;

  constructor(private baseUrl: string) {
    this.client = axios.create({
      baseURL: `${baseUrl.replace(/\/$/, '')}`,
    });
  }

  async getTorrents() {
    const response = await this.client.get('/torrents');
    return response.data;
  }

  async addTorrent(link: string, title?: string, save: boolean = true) {
    const response = await this.client.post('/torrents', {
      action: 'add',
      link,
      title,
      save,
    });
    return response.data;
  }

  async getTorrentStatus(hash: string) {
    const response = await this.client.post('/torrents', {
      action: 'get',
      hash,
    });
    return response.data;
  }

  async removeTorrent(hash: string) {
    const response = await this.client.post('/torrents', {
      action: 'rem',
      hash,
    });
    return response.data;
  }

  getStreamUrl(hash: string, index: number = 0) {
    return `${this.baseUrl}/stream?hash=${hash}&index=${index}&play`;
  }
}
