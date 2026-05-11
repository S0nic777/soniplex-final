<script context="module">
  export function load() {
    return {
      status: 302,
      redirect: '/home'
    };
  }
</script>

<script>
  import { onMount } from 'svelte';
  
  onMount(() => {
    window.location.href = '/home';
  });
</script>
