export interface JellyfinLibrary {
  Id: string;
  Name: string;
  CollectionType?: string;
}

export interface JellyfinItem {
  Id: string;
  Name: string;
  OriginalTitle?: string;
  Type: string;
  RunTimeTicks?: number;
  IndexNumber?: number;
  ParentIndexNumber?: number;
  ProductionYear?: number;
  Overview?: string;
  CommunityRating?: number;
  OfficialRating?: string;
  Taglines?: string[];
  Genres?: string[];
  ImageTags: {
    Primary?: string;
    Logo?: string;
    Thumb?: string;
    Backdrop?: string;
    Banner?: string;
  };
  BackdropImageTags?: string[];
  UserData?: {
    PlaybackPositionTicks: number;
    PlayCount: number;
    IsFavorite: boolean;
    LastPlayedDate?: string;
    Played: boolean;
  };
  SeriesId?: string;
  SeriesName?: string;
  SeasonId?: string;
  SeasonName?: string;
  MediaType?: string;
}

export interface PlaybackInfoResponse {
  MediaSources: MediaSource[];
  PlaySessionId: string;
}

export interface MediaSource {
  Id: string;
  Path: string;
  Protocol: string;
  Container: string;
  Size: number;
  Name: string;
  IsRemote: boolean;
}
