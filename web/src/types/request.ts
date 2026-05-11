import { MediaType } from './media';

export type RequestStatus = 'pending' | 'approved' | 'declined' | 'available' | 'failed';

export interface MediaRequest {
  id: string;
  userId: string;
  externalId: number; // TMDB or TVDB ID
  mediaType: MediaType;
  status: RequestStatus;
  title: string;
  posterPath?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RequestStats {
  total: number;
  pending: number;
  approved: number;
  available: number;
}
