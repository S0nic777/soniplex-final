<script lang="ts">
  import { onMount } from 'svelte';
  import axios from 'axios';
  import { Play, Info, Zap, Download } from 'lucide-svelte';

  let movies = [];
  let shows = [];
  let recentlyAdded = [];
  let trending = [];
  let popularMovies = [];
  let popularTv = [];
  let anime = [];
  let actionMovies = [];
  let pendingRequests = [];
  let libraryLoading = true;
  let discoverLoading = true;

  onMount(async () => {
    // Fetch Discover
    try {
      const res = await axios.get('/api/discover/lists');
      trending = res.data.trending || [];
      popularMovies = res.data.popularMovies || [];
      popularTv = res.data.popularTv || [];
      anime = res.data.anime || [];
      actionMovies = res.data.actionMovies || [];
    } catch (e) {
      console.error(e);
    } finally {
      discoverLoading = false;
    }

    // Fetch Library (mocking API for now if Jellyfin isn't ready)
    try {
      const resM = await axios.get('/api/jellyfin/Items?IncludeItemTypes=Movie&Recursive=true&Fields=PrimaryImageAspectRatio,Overview,Genres');
      movies = resM.data.Items || [];
      const resS = await axios.get('/api/jellyfin/Items?IncludeItemTypes=Series&Recursive=true&Fields=PrimaryImageAspectRatio,Overview,Genres');
      shows = resS.data.Items || [];
    } catch(e) {} finally { libraryLoading = false; }
  });

  $: heroItem = (trending && trending.length > 0 ? {
    id: trending[0].id.toString(),
    title: trending[0].title || trending[0].name,
    overview: trending[0].overview,
    posterPath: trending[0].posterPath?.startsWith('http') ? trending[0].posterPath : `https://image.tmdb.org/t/p/w500${trending[0].posterPath}`,
    backdropPath: trending[0].backdropPath?.startsWith('http') ? trending[0].backdropPath : `https://image.tmdb.org/t/p/original${trending[0].backdropPath || trending[0].posterPath}`,
    genres: [],
    mediaType: trending[0].mediaType || 'movie',
    voteAverage: trending[0].voteAverage || 8.5
  } : null) || (recentlyAdded?.[0] ? { ...recentlyAdded[0], mediaType: 'movie' } : null);

</script>

<div class="space-y-16 pb-24 px-4 md:px-8">
  <!-- 1. CINEMATIC HERO -->
  <section class="-mx-4 md:-mx-8 -mt-8">
    {#if heroItem}
      <div class="relative w-full h-[70vh] min-h-[500px] overflow-hidden rounded-3xl shadow-2xl mb-12 border border-white/5">
        <div class="absolute inset-0">
          <img src={heroItem.backdropPath} alt={heroItem.title} class="object-cover w-full h-full" />
          <div class="absolute inset-0 bg-gradient-to-r from-black via-black/40 to-transparent"></div>
          <div class="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent"></div>
        </div>
        <div class="relative h-full flex flex-col justify-center px-8 md:px-16 max-w-3xl">
          <div class="flex flex-wrap gap-2 mb-4">
             <span class="px-2 py-0.5 bg-soniplex-accent text-black text-[10px] font-black rounded uppercase tracking-tighter">Live Stream</span>
          </div>
          <h1 class="text-4xl md:text-7xl font-black text-white mb-4 leading-tight font-display">{heroItem.title}</h1>
          <p class="text-zinc-300 text-base md:text-lg mb-8 line-clamp-3 md:line-clamp-4 max-w-xl leading-relaxed">{heroItem.overview}</p>
          <div class="flex flex-wrap gap-4">
            <a href={`/watch/${heroItem.id}?type=online&mediaType=${heroItem.mediaType}`} class="flex items-center gap-2 px-8 py-3 bg-soniplex-accent hover:bg-yellow-400 text-black font-bold rounded-xl transition-all transform hover:scale-105">
              <Play class="w-5 h-5 fill-current" />
              <span>Watch Now</span>
            </a>
          </div>
        </div>
      </div>
    {:else}
      <div class="w-full h-[80vh] bg-zinc-900 animate-pulse flex items-center justify-center">
         <p class="text-zinc-700 font-black uppercase tracking-[0.5em]">Establishing Connection...</p>
      </div>
    {/if}
  </section>

  <!-- 2. GLOBAL TRENDING -->
  <section class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-3xl font-black text-white tracking-tighter uppercase">Global Top 10</h2>
        <p class="text-soniplex-accent text-[10px] font-black uppercase tracking-[0.3em] mt-1">Live Cloud Discovery</p>
      </div>
    </div>
    
    {#if trending.length > 0}
      <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
        {#each trending.slice(1, 13) as item}
          <a href={`/watch/${item.id}?type=online&mediaType=${item.mediaType}`} class="relative aspect-[2/3] rounded-[32px] overflow-hidden group border border-white/5 bg-zinc-900 shadow-2xl block">
             <img src={item.posterPath || '/placeholder.png'} alt={item.title} class="object-cover w-full h-full opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-700" />
             <div class="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          </a>
        {/each}
      </div>
    {:else if discoverLoading}
      <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
        {#each Array(6) as _, i}
          <div class="aspect-[2/3] bg-white/5 rounded-[32px] animate-pulse"></div>
        {/each}
      </div>
    {/if}
  </section>
</div>
