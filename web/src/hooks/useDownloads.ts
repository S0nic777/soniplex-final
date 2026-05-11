import useSWR from 'swr';
import { RadarrClient } from '../lib/radarr/client';
import { SonarrClient } from '../lib/sonarr/client';

const radarrClient = new RadarrClient(process.env.NEXT_PUBLIC_APP_URL + '/api/radarr', '');
const sonarrClient = new SonarrClient(process.env.NEXT_PUBLIC_APP_URL + '/api/sonarr', '');

export function useDownloads() {
  const { data: moviesQueue, error: moviesError, mutate: mutateMovies } = useSWR(
    '/api/radarr/queue',
    () => radarrClient.getDownloadQueue(),
    { refreshInterval: 10000 }
  );

  const { data: showsQueue, error: showsError, mutate: mutateShows } = useSWR(
    '/api/sonarr/queue',
    () => sonarrClient.getDownloadQueue(),
    { refreshInterval: 10000 }
  );

  return {
    moviesQueue: moviesQueue || [],
    showsQueue: showsQueue || [],
    isLoading: !moviesQueue && !moviesError && !showsQueue && !showsError,
    isError: moviesError || showsError,
    mutateMovies,
    mutateShows,
  };
}