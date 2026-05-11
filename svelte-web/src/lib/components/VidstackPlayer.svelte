<script lang="ts">
  import 'vidstack/player/styles/default/theme.css';
  import 'vidstack/player/styles/default/layouts/video.css';

  import { onMount, onDestroy } from 'svelte';

  export let streamUrl: string = '';
  export let title: string = '';
  export let posterUrl: string = '';

  let player: any;
  
  // Use page visibility API to prevent pause on background
  function handleVisibilityChange() {
    if (document.visibilityState === 'hidden') {
      // Overriding background pause behavior
      if (player && player.paused) {
        player.play().catch(() => {});
      }
    }
  }

  onMount(async () => {
    // Load vidstack dynamically
    const { MediaPlayerElement } = await import('vidstack/elements');
    
    // Listen for visibility change
    document.addEventListener('visibilitychange', handleVisibilityChange);
  });

  onDestroy(() => {
    document.removeEventListener('visibilitychange', handleVisibilityChange);
  });
</script>

<div class="relative w-full h-full bg-black group overflow-hidden flex items-center justify-center">
  <media-player
    class="w-full aspect-video bg-slate-900 text-white font-sans overflow-hidden rounded-md ring-media-focus data-[focus]:ring-4"
    title={title}
    src={streamUrl}
    poster={posterUrl}
    crossorigin
    playsinline
    bind:this={player}
  >
    <media-provider>
      {#if posterUrl}
        <media-poster class="vds-poster" src={posterUrl} alt={title}></media-poster>
      {/if}
    </media-provider>

    <media-video-layout
      thumbnails="https://files.vidstack.io/sprite-data/thumbnails.vtt"
    ></media-video-layout>
  </media-player>
</div>

<style>
  /* Custom styles for Vidstack to fit Soniplex theme */
  media-player {
    --media-brand: #facc15;
    --media-focus-ring: #facc15;
  }
</style>
