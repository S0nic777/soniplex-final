export type MediaType = 'movie' | 'tv' | 'season' | 'episode' | 'person';

export interface MediaBase {
  id: string;
  title: string;
  originalTitle?: string;
  overview?: string;
  posterPath?: string;
  backdropPath?: string;
  releaseDate?: string;
  voteAverage?: number;
  genres?: string[];
  mediaType: MediaType;
}

export interface Movie extends MediaBase {
  mediaType: 'movie';
  runtime?: number;
  tmdbId?: number;
}

export interface Show extends MediaBase {
  mediaType: 'tv';
  tvdbId?: number;
  seasonsCount?: number;
  episodesCount?: number;
}

export interface MediaCollection {
  id: string;
  name: string;
  items: (Movie | Show)[];
}

export interface WatchProgress {
  mediaId: string;
  positionTicks: number;
  durationTicks: number;
  percentComplete: number;
  isFinished: boolean;
  lastWatchedAt: string;
}
