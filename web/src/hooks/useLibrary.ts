import useSWR from 'swr';
import axios from 'axios';
import { Movie, Show } from '@/types/media';

// Helper to map Jellyfin PascalCase to our camelCase types
const mapJellyfinItem = (item: any): Movie | Show => {
  if (!item) return {} as any;
  
  const isMovie = item.Type === 'Movie';
  
  return {
    id: item.Id,
    title: item.Name || item.OriginalTitle,
    overview: item.Overview,
    posterPath: item.ImageTags?.Primary ? `/Items/${item.Id}/Images/Primary` : undefined,
    backdropPath: item.ImageTags?.Backdrop ? `/Items/${item.Id}/Images/Backdrop` : undefined,
    releaseDate: item.PremiereDate || item.ProductionYear?.toString(),
    voteAverage: item.CommunityRating,
    genres: item.Genres || [],
    mediaType: isMovie ? 'movie' : 'tv',
    // Add UserData mapping to prevent "undefined" crashes in components
    userData: item.UserData ? {
      percentComplete: item.UserData.PlayedPercentage || 0,
      isFinished: item.UserData.Played || false,
      lastWatchedAt: item.UserData.LastPlayedDate
    } : { percentComplete: 0, isFinished: false }
  } as any;
};

const fetcher = (url: string) => axios.get(url).then(res => {
  const items = res.data?.Items || (Array.isArray(res.data) ? res.data : []);
  return items.map(mapJellyfinItem).filter((item: any) => item.id);
});

export function useLibrary() {
  const { data: movies, error: moviesError, isLoading: moviesLoading } = useSWR<Movie[]>('/api/jellyfin/Items?IncludeItemTypes=Movie&Recursive=true&Fields=PrimaryImageAspectRatio,Overview,Genres', fetcher);
  const { data: shows, error: showsError, isLoading: showsLoading } = useSWR<Show[]>('/api/jellyfin/Items?IncludeItemTypes=Series&Recursive=true&Fields=PrimaryImageAspectRatio,Overview,Genres', fetcher);
  const { data: recentlyAdded, error: recentlyError, isLoading: recentlyLoading } = useSWR<(Movie | Show)[]>('/api/jellyfin/Items?Limit=20&Recursive=true&SortBy=DateCreated&SortOrder=Descending&IncludeItemTypes=Movie,Series&Fields=PrimaryImageAspectRatio,Overview,Genres', fetcher);

  return {
    movies: movies || [],
    shows: shows || [],
    recentlyAdded: recentlyAdded || [],
    isLoading: moviesLoading || showsLoading || recentlyLoading,
    error: moviesError || showsError || recentlyError,
  };
}

export function useMediaDetails(id: string) {
  // Use the /Items list endpoint with a filter for the specific ID. 
  // This is more reliable than the direct /Items/{id} endpoint which requires a UserId for many fields.
  const { data: item, error, isLoading } = useSWR<Movie | Show>(id ? `/api/jellyfin/Items?Ids=${id}&Fields=PrimaryImageAspectRatio,Overview,Genres` : null, (url) => 
    axios.get(url).then(res => {
      const items = res.data?.Items || [];
      return items.length > 0 ? mapJellyfinItem(items[0]) : null;
    })
  );
  return { item, error, isLoading };
}

export function useSeasons(seriesId: string) {
  const { data, error, isLoading } = useSWR(seriesId ? `/api/jellyfin/Shows/${seriesId}/Seasons` : null, (url) => 
    axios.get(url).then(res => res.data.Items)
  );
  return { seasons: data || [], error, isLoading };
}

export function useEpisodes(seriesId: string, seasonId: string) {
  const { data, error, isLoading } = useSWR(seriesId && seasonId ? `/api/jellyfin/Shows/${seriesId}/Episodes?SeasonId=${seasonId}` : null, (url) => 
    axios.get(url).then(res => res.data.Items)
  );
  return { episodes: data || [], error, isLoading };
}
