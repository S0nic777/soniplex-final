import useSWR from 'swr';
import axios from 'axios';
import { MediaRequest, RequestStats } from '@/types/request';

const fetcher = (url: string) => axios.get(url).then(res => res.data);

export function useRequests() {
  const { data: requests, error, isLoading, mutate } = useSWR<MediaRequest[]>('/api/requests', fetcher);
  const { data: stats } = useSWR<RequestStats>('/api/requests/stats', fetcher);

  const createRequest = async (tmdbId: number, mediaType: 'movie' | 'tv', title: string, posterPath?: string) => {
    const { data } = await axios.post('/api/requests', { tmdbId, mediaType, title, posterPath });
    mutate();
    return data;
  };

  const updateRequestStatus = async (requestId: string, status: MediaRequest['status']) => {
    const { data } = await axios.patch(`/api/requests/${requestId}`, { status });
    mutate();
    return data;
  };

  return {
    requests,
    stats,
    isLoading,
    error,
    createRequest,
    updateRequestStatus,
  };
}

export function useRequestSearch(query: string) {
  const { data: results, error, isLoading } = useSWR(query ? `/api/requests/search?query=${encodeURIComponent(query)}` : null, fetcher);
  return { results, error, isLoading };
}
