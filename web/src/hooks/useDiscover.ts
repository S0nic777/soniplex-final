'use client';

import useSWR from 'swr';
import axios from 'axios';

const fetcher = (url: string) => axios.get(url).then(res => res.data);

export function useDiscover() {
  const { data, error, isLoading } = useSWR('/api/discover/lists', fetcher, {
    revalidateOnFocus: false,
    revalidateIfStale: true,
    errorRetryCount: 1,
    timeout: 10000 
  });

  return {
    trending: data?.trending || [],
    popularMovies: data?.popularMovies || [],
    popularTv: data?.popularTv || [],
    anime: data?.anime || [],
    actionMovies: data?.actionMovies || [],
    isLoading,
    error,
  };
}
