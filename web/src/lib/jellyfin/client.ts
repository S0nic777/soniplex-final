import axios, { AxiosInstance } from 'axios';
import { JellyfinItem, JellyfinLibrary, PlaybackInfoResponse } from './types';

export class JellyfinClient {
  private client: AxiosInstance;
  private baseUrl: string;
  private apiKey: string;

  constructor(baseUrl: string, apiKey: string) {
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.apiKey = apiKey;
    this.client = axios.create({
      baseURL: `${this.baseUrl}`,
      headers: {
        'X-Emby-Token': this.apiKey,
        'Accept': 'application/json',
      },
    });
  }

  async getLibraries(): Promise<JellyfinLibrary[]> {
    const response = await this.client.get('/Library/VirtualFolders');
    return response.data;
  }

  async getMovies(params: any = {}): Promise<JellyfinItem[]> {
    const response = await this.client.get('/Items', {
      params: {
        IncludeItemTypes: 'Movie',
        Recursive: true,
        Fields: 'PrimaryImageAspectRatio,ProductionYear,UserData,Genres,ImageTags',
        ...params,
      },
    });
    return response.data.Items;
  }

  async getShows(params: any = {}): Promise<JellyfinItem[]> {
    const response = await this.client.get('/Items', {
      params: {
        IncludeItemTypes: 'Series',
        Recursive: true,
        Fields: 'PrimaryImageAspectRatio,ProductionYear,UserData,Genres,ImageTags',
        ...params,
      },
    });
    return response.data.Items;
  }

  async getItemById(id: string): Promise<JellyfinItem> {
    const response = await this.client.get(`/Items/${id}`);
    return response.data;
  }

  async getRecentlyAdded(mediaType: 'Movie' | 'Series', limit: number = 10): Promise<JellyfinItem[]> {
    const response = await this.client.get('/Items', {
      params: {
        IncludeItemTypes: mediaType,
        Limit: limit,
        Recursive: true,
        SortBy: 'DateCreated',
        SortOrder: 'Descending',
        Fields: 'PrimaryImageAspectRatio,ProductionYear,UserData,Genres,ImageTags',
      },
    });
    return response.data.Items;
  }

  async searchItems(query: string): Promise<JellyfinItem[]> {
    const response = await this.client.get('/Items', {
      params: {
        SearchTerm: query,
        Recursive: true,
        Fields: 'PrimaryImageAspectRatio,ProductionYear,UserData,Genres,ImageTags',
      },
    });
    return response.data.Items;
  }

  getStreamUrl(itemId: string, userId: string): string {
    return `${this.baseUrl}/Videos/${itemId}/stream?UserId=${userId}&api_key=${this.apiKey}`;
  }

  getDownloadUrl(itemId: string): string {
    return `${this.baseUrl}/Items/${itemId}/Download?api_key=${this.apiKey}`;
  }

  getImageUrl(itemId: string, type: 'Primary' | 'Logo' | 'Thumb' | 'Backdrop' | 'Banner' = 'Primary', quality: number = 90): string {
    return `${this.baseUrl}/Items/${itemId}/Images/${type}?quality=${quality}`;
  }

  async getPlaybackInfo(itemId: string, userId: string): Promise<PlaybackInfoResponse> {
    const response = await this.client.post(`/Items/${itemId}/PlaybackInfo`, {}, {
      params: { UserId: userId }
    });
    return response.data;
  }
}
