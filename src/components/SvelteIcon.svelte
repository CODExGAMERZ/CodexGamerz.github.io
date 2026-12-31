<script lang="ts">
  import { getIcon } from '../lib/icons';

  interface Props {
    name: string;
    class?: string;
    style?: string;
    ariaLabel?: string;
  }

  let { name, class: className = 'w-4 h-4', style = '', ariaLabel }: Props = $props();
  const icon = $derived(getIcon(name));
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox={`0 0 ${icon.w} ${icon.h}`}
  class={className}
  style={style}
  width="1em"
  height="1em"
  fill="currentColor"
  aria-hidden={ariaLabel ? undefined : 'true'}
  aria-label={ariaLabel}
  role={ariaLabel ? 'img' : undefined}
>
  {@html icon.body}
</svg>
