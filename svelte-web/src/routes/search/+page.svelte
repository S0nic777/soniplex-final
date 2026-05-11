<script lang="ts">
  import { page } from '$app/stores';
  import { onMount } from 'svelte';
  import axios from 'axios';
  import { Search, Loader2, Plus, Play, Sparkles, Globe, ShieldCheck } from 'lucide-svelte';

  let initialQuery = $page.url.searchParams.get('q') || '';
  let query = initialQuery;
  let results: any[] = [];
  let isLoading = false;
  let requestingId: any = null;

  let searchTimeout: any;

  const performSearch = async (searchTerm: string) => {
    if (searchTerm.length < 2) {
      results = [];
      return;
    }
    isLoading = true;
    try {
      const res = await axios.get(`/api/requests/search?q=${encodeURIComponent(searchTerm)}`);
      results = res.data.results || [];
    } catch (err) {
      console.error('Search failed:', err);
    } finally {
      isLoading = false;
    }
  };

  onMount(() => {
    if (initialQuery) {
      performSearch(initialQuery);
    }
  });

  $: {
    if (query !== undefined) {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        performSearch(query);
      }, 500);
    }
  }

  const handleRequest = async (item: any) => {
    requestingId = item.id;
    try {
      await axios.post('/api/requests', {
        tmdbId: parseInt(item.id),
        mediaType: item.mediaType,
        title: item.title,
        posterPath: item.posterPath
      });
      alert(`Requested: ${item.title}`);
    } catch (err) {
      alert('Request failed. It might already be in progress.');
    } finally {
      requestingId = null;
    }
  };
</script>

<div class="max-w-7xl mx-auto px-4 py-10">
  <div class="space-y-12">
    <!-- 1. SEARCH HEADER -->
    <div class="relative">
      <div class="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
        <Search class="w-6 h-6 text-zinc-500" />
      </div>
      <input
        type="text"
        bind:value={query}
        class="block w-full pl-16 pr-6 py-6 bg-white/[0.02] border border-white/5 rounded-[32px] text-white text-xl placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-soniplex-accent/20 focus:border-soniplex-accent/30 transition-all shadow-2xl"
        placeholder="Search the global cloud and your library..."
      />
      {#if isLoading}
        <div class="absolute inset-y-0 right-8 flex items-center">
          <Loader2 class="w-6 h-6 text-soniplex-accent animate-spin" />
        </div>
      {/if}
    </div>

    <!-- 2. RESULTS GRID -->
    <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
      {#each results as item (item.source + '-' + item.id)}
        <div
          class="group relative bg-zinc-900/40 rounded-[32px] border border-white/5 overflow-hidden hover:border-soniplex-accent/30 transition-all duration-500"
        >
          <!-- Image Section -->
          <div class="aspect-[2/3] relative overflow-hidden">
            <img
              src={item.posterPath || '/placeholder.png'}
              alt={item.title}
              class="object-cover w-full h-full transition-transform duration-700 group-hover:scale-110 opacity-80 group-hover:opacity-100"
            />
            
            <!-- Source Badge -->
            <div class="absolute top-4 left-4 z-10 flex gap-2">
              {#if item.source === 'local'}
                <span class="flex items-center gap-1 px-3 py-1 bg-green-500 text-black text-[9px] font-black uppercase tracking-widest rounded-full shadow-lg">
                  <ShieldCheck size={10} class="fill-current" /> In Library
                </span>
              {:else}
                <span class="flex items-center gap-1 px-3 py-1 bg-blue-600 text-white text-[9px] font-black uppercase tracking-widest rounded-full shadow-lg">
                  <Globe size={10} /> Global Cloud
                </span>
              {/if}
            </div>

            <!-- Overlay Controls -->
            <div class="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-6 gap-3">
               <a 
                 href={`/watch/${item.id}${item.source !== 'local' ? `?type=online&mediaType=${item.mediaType}` : ''}`}
                 class="w-full py-3 bg-soniplex-accent text-black font-black text-xs uppercase tracking-widest rounded-2xl flex items-center justify-center gap-2 hover:scale-105 transition-transform"
               >
                 <Play size={14} class="fill-current" /> Watch Now
               </a>
               
               {#if item.source !== 'local'}
                  <button 
                    disabled={requestingId === item.id}
                    on:click={() => handleRequest(item)}
                    class="w-full py-3 bg-white/10 backdrop-blur-md text-white font-black text-xs uppercase tracking-widest rounded-2xl flex items-center justify-center gap-2 hover:bg-white/20 transition-all"
                  >
                    {#if requestingId === item.id}
                      <Loader2 size={14} class="animate-spin" /> 
                    {:else}
                      <Plus size={14} />
                    {/if}
                    Request File
                  </button>
               {/if}
            </div>
          </div>

          <!-- Text Info -->
          <div class="p-5">
            <h3 class="font-black text-white text-sm line-clamp-1 group-hover:text-soniplex-accent transition-colors uppercase tracking-tight">{item.title}</h3>
            <div class="flex items-center gap-3 mt-1.5">
               <span class="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{item.mediaType}</span>
               <span class="w-1 h-1 bg-zinc-800 rounded-full"></span>
               <span class="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                 {item.releaseDate ? (item.releaseDate.length > 4 ? new Date(item.releaseDate).getFullYear() : item.releaseDate) : 'N/A'}
               </span>
            </div>
          </div>
        </div>
      {/each}
    </div>

    <!-- 3. EMPTY STATES -->
    {#if !isLoading && results.length === 0}
      <div class="text-center py-40 bg-white/[0.01] rounded-[60px] border border-dashed border-white/5">
         <div class="inline-block p-10 bg-soniplex-accent/5 rounded-full mb-8">
            <Sparkles class="w-16 h-16 text-soniplex-accent/20" />
         </div>
         <h2 class="text-3xl font-black text-white uppercase tracking-tighter">Universal Discovery</h2>
         <p class="text-zinc-500 mt-4 max-w-md mx-auto font-medium">
           Type anything above to search across the entire global movie database and your local library simultaneously.
         </p>
      </div>
    {/if}
  </div>
</div>
