<script lang="ts">
  import { page } from '$app/stores';
  import { onMount } from 'svelte';
  import axios from 'axios';
  import { Loader2, AlertCircle, Play, Download, Star, X, MonitorPlay } from 'lucide-svelte';
  import VidstackPlayer from '$lib/components/VidstackPlayer.svelte';

  $: id = $page.params.id;
  $: isOnline = $page.url.searchParams.get('type') === 'online';
  $: mediaType = $page.url.searchParams.get('mediaType') || 'movie';

  let item: any = null;
  let itemLoading = true;
  let isPlaying = false;
  let streamingUrl: string | null = null;
  let currentMagnet: string | null = null;
  let showMagnetSelector = false;
  let magnets: any[] = [];
  let isSearchingMagnets = false;
  let resolverError: string | null = null;
  let bufferStatus: any = null;

  let statsInterval: any;

  // Mock library hooks for now. Focus on the core functionality
  onMount(async () => {
    itemLoading = true;
    try {
      if (isOnline) {
        const res = await axios.get(`/api/discover/details/${mediaType}/${id}`);
        item = res.data;
      } else {
        // Local Jellyfin item
        const res = await axios.get(`/api/jellyfin/Users/me/Items/${id}`);
        item = res.data;
      }
    } catch (err) {
      console.error(err);
    } finally {
      itemLoading = false;
    }
  });

  $: bannerUrl = item?.backdropPath || item?.posterPath;
  $: isFallback = item?.title === "Metadata Unavailable";
  $: isSeries = item?.mediaType === 'tv' || item?.Type === 'Series';

  const handleWatchClick = async () => {
    if (!isOnline) {
       streamingUrl = `/api/jellyfin/Videos/${item?.id}/master.m3u8?MediaSourceId=${item?.id}`;
       isPlaying = true;
       return;
    }
    isSearchingMagnets = true;
    showMagnetSelector = true;
    try {
      let query = item?.title || '';
      const res = await fetch(`/api/prowlarr/search?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      magnets = Array.isArray(data) ? data : [];
    } catch (err) { magnets = []; } 
    finally { isSearchingMagnets = false; }
  };

  const startTorrentStream = async (magnet: string, forceDownload = false) => {
     currentMagnet = magnet;
     resolverError = null;
     if (forceDownload) {
        showMagnetSelector = false;
        window.location.href = magnet;
        return;
     }
     
     isPlaying = true;
     showMagnetSelector = false;
     try {
       const res = await axios.post('/api/torrent/resolve', { link: magnet });
       if (res.data.streamUrl) {
          streamingUrl = res.data.streamUrl;
       }
     } catch (err: any) { 
        console.error("Stream Handoff Failed:", err);
        resolverError = err.response?.data?.error || "Resolution Failed";
     }
  };

  const handleDownload = async () => {
    if (!isOnline) {
       window.open(`/api/jellyfin/Items/${item?.id}/Download`, '_blank');
       return;
    }
    if (!currentMagnet) {
       showMagnetSelector = true;
       handleWatchClick();
       return;
    }
    window.location.href = currentMagnet;
  };
</script>

{#if itemLoading}
  <div class="flex flex-col items-center justify-center min-h-screen bg-[#020202]">
    <Loader2 class="animate-spin w-10 h-10 text-soniplex-accent mb-4" />
    <p class="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-600">Syncing Quantum Link</p>
  </div>
{:else}
  <div class="min-h-screen bg-[#050505] text-white">
    {#if !isPlaying}
      <section class="relative min-h-[75vh] w-full flex flex-col justify-end pb-16">
        <div class="absolute inset-0 z-0">
          <img src={bannerUrl || ''} alt="" class="object-cover w-full h-full opacity-50" />
          <div class="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/70 to-transparent"></div>
          <div class="absolute inset-0 bg-gradient-to-r from-[#050505] via-transparent to-transparent"></div>
        </div>

        <div class="relative z-10 container mx-auto px-6 md:px-12 lg:px-20 max-w-7xl">
          <div class="max-w-3xl space-y-6">
            <div class="flex items-center gap-3">
              <span class="bg-soniplex-accent text-black px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider">{isOnline ? 'ONLINE' : 'PREMIUM'}</span>
              {#if isFallback}
                <span class="bg-red-500 text-white px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider">OFFLINE MODE</span>
              {/if}
            </div>

            <h1 class="text-5xl md:text-8xl font-black tracking-tighter leading-tight">{item?.title}</h1>

            {#if !isFallback}
              <div class="flex items-center gap-6 text-sm font-bold text-zinc-400 uppercase tracking-widest">
                 <div class="flex items-center gap-1.5 text-green-500"><Star size={16} class="fill-current" /> {item?.voteAverage?.toFixed(1) || '8.5'}</div>
                 <div>{item?.releaseDate ? new Date(item.releaseDate).getFullYear() : '2024'}</div>
                 <div class="px-2 py-0.5 border border-zinc-700 rounded text-[10px]">4K ULTRA HD</div>
              </div>
            {/if}

            <p class="text-lg text-zinc-300 font-medium leading-relaxed max-w-2xl">{item?.overview}</p>

            <div class="flex flex-wrap gap-4 pt-4">
              <button on:click={handleWatchClick} class="bg-white text-black px-12 py-5 rounded-2xl font-black flex items-center gap-3 hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-white/5 group">
                <Play size={20} class="fill-black" />
                <span>{isFallback ? 'SEARCH TORRENTS ANYWAY' : 'WATCH NOW'}</span>
              </button>
              <button on:click={handleDownload} class="bg-zinc-800/80 backdrop-blur-md px-10 py-5 rounded-2xl font-black flex items-center gap-3 hover:bg-zinc-700 transition-all text-sm">
                <Download size={24} /> DOWNLOAD
              </button>
            </div>
          </div>
        </div>
      </section>
    {:else}
      <section class="fixed inset-0 z-[500] bg-black flex flex-col">
         <div class="absolute top-6 left-6 z-[510] flex items-center gap-6">
            <button on:click={() => { isPlaying = false; streamingUrl = null; currentMagnet = null; }} class="p-4 bg-black/40 hover:bg-white/10 backdrop-blur-2xl rounded-full border border-white/10 transition-all">
              <X size={28} />
            </button>
            <div>
               <h2 class="text-white font-bold text-lg tracking-tight">{item?.title}</h2>
               {#if isOnline}
                 <div class="flex items-center gap-2 mt-1">
                    <button class="flex items-center gap-1.5 px-3 py-1 bg-orange-500/20 text-orange-400 rounded-md text-[9px] font-black uppercase tracking-wider border border-orange-500/30 hover:bg-orange-500 hover:text-white transition-all">
                       <MonitorPlay size={10} /> Open in VLC
                    </button>
                    <button on:click={handleDownload} class="flex items-center gap-1.5 px-3 py-1 bg-green-500/20 text-green-400 rounded-md text-[9px] font-black uppercase tracking-wider border border-green-500/30 hover:bg-green-500 hover:text-white transition-all">
                       <Download size={10} /> Save to Device
                    </button>
                 </div>
               {/if}
            </div>
         </div>
         
         <div class="flex-1 w-full h-full flex items-center justify-center bg-black relative">
            {#if isOnline && !streamingUrl && !resolverError}
               <div class="flex flex-col items-center gap-6">
                  <div class="relative">
                     <div class="w-24 h-24 rounded-full border-4 border-white/5 border-t-soniplex-accent animate-spin"></div>
                  </div>
                  <div class="text-center">
                     <p class="font-black uppercase tracking-widest text-sm">Resolving Magnet Link</p>
                     <p class="text-zinc-600 text-[10px] mt-2 font-bold uppercase tracking-tighter">Connecting to TorrServer swarm...</p>
                  </div>
               </div>
            {:else if resolverError}
               <div class="flex flex-col items-center gap-6 p-12 text-center">
                  <AlertCircle class="w-16 h-16 text-red-500" />
                  <h3 class="text-2xl font-black uppercase tracking-tighter text-white">Stream Error</h3>
                  <p class="text-zinc-500 max-w-xs">{resolverError}</p>
                  <button on:click={() => { isPlaying = false; showMagnetSelector = true; }} class="px-8 py-3 bg-soniplex-accent text-black font-black rounded-xl uppercase text-xs">Pick Different Source</button>
               </div>
            {:else}
              <div class="w-full h-full overflow-hidden">
                 <VidstackPlayer
                    title={item?.title || ''}
                    posterUrl={item?.posterPath}
                    streamUrl={streamingUrl}
                  />
              </div>
            {/if}
         </div>
      </section>
    {/if}

    {#if showMagnetSelector}
      <div class="fixed inset-0 z-[600] flex items-center justify-center bg-black/95 backdrop-blur-xl p-6">
         <div class="bg-[#111] w-full max-w-3xl rounded-[40px] border border-white/10 overflow-hidden shadow-2xl">
            <div class="p-10 border-b border-white/5 flex justify-between items-center bg-gradient-to-b from-white/5 to-transparent">
               <div>
                  <h2 class="text-3xl font-black tracking-tight uppercase">Stream Selection</h2>
                  <p class="text-zinc-500 text-xs font-bold mt-1 uppercase tracking-widest">Optimized Torrent Cloud</p>
               </div>
               <button on:click={() => showMagnetSelector = false} class="p-4 bg-zinc-900 rounded-full text-zinc-500 hover:text-white transition-all"><X /></button>
            </div>
            <div class="p-6 max-h-[50vh] overflow-y-auto space-y-3 custom-scrollbar">
               {#if isSearchingMagnets}
                  <div class="py-24 flex flex-col items-center gap-6 text-soniplex-accent">
                     <Loader2 class="animate-spin w-12 h-12" />
                     <p class="text-xs font-black uppercase tracking-[0.4em] animate-pulse text-center px-12">Scraping Global Indexers for high-fidelity sources...</p>
                  </div>
               {:else if magnets.length === 0}
                  <div class="py-24 flex flex-col items-center gap-4 text-zinc-600">
                     <AlertCircle class="w-12 h-12 opacity-20" />
                     <p class="text-xs font-black uppercase tracking-widest">No streamable sources found</p>
                     <button on:click={handleWatchClick} class="mt-2 text-soniplex-accent text-[10px] font-black uppercase tracking-widest border-b border-soniplex-accent/30 pb-1">Retry Search</button>
                  </div>
               {:else}
                  {#each magnets as m}
                    <div class="flex items-center justify-between p-6 bg-white/[0.03] rounded-[32px] border border-white/5 hover:border-soniplex-accent transition-all group">
                       <div class="min-w-0 pr-6 text-left">
                          <p class="font-black text-sm truncate uppercase tracking-tighter text-white group-hover:text-soniplex-accent transition-colors">{m.title}</p>
                          <div class="flex gap-4 mt-1 text-[10px] font-black tracking-widest opacity-60">
                             <span>{Math.round(m.size/1024/1024/1024*100)/100} GB</span>
                             <span class={m.seeders > 10 ? 'text-green-500' : ''}>{m.seeders} SEEDS</span>
                             <span class="uppercase">{m.indexer}</span>
                          </div>
                       </div>
                       <div class="flex gap-2">
                          <button on:click={() => startTorrentStream(m.magnet, true)} class="p-4 bg-white/5 hover:bg-green-500 hover:text-black rounded-2xl transition-all" title="Download to Device"><Download size={20} /></button>
                          <button on:click={() => startTorrentStream(m.magnet)} class="p-4 bg-soniplex-accent text-black rounded-2xl transition-all" title="Stream in Browser"><Play size={20} class="fill-current" /></button>
                       </div>
                    </div>
                  {/each}
               {/if}
            </div>
         </div>
      </div>
    {/if}
  </div>
{/if}
