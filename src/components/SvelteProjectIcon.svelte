<script lang="ts">
  import { PROJECT_ICON_PATHS, type ProjectIconKey } from '../lib/projectIcons';

  interface Props {
    name: ProjectIconKey;
    class?: string;
  }

  let { name, class: className = 'w-6 h-6' }: Props = $props();
  const paths = $derived(PROJECT_ICON_PATHS[name]);
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.8"
  stroke-linecap="round"
  stroke-linejoin="round"
  class={className}
  aria-hidden="true"
>
  {@html paths}
</svg>
