<script lang="ts">
  import { onMount } from 'svelte';
  import { TYPING_WORDS } from '../data/site';
  import { prefersReducedMotion } from '../lib/motion';

  let displayText = $state<string>(TYPING_WORDS[0]);

  onMount(() => {
    if (prefersReducedMotion()) return;

    let wordIdx = 0;
    let charIdx = TYPING_WORDS[0].length;
    let deleting = true;
    let timer = 0;

    const tick = () => {
      const word = TYPING_WORDS[wordIdx];
      if (!deleting && charIdx === word.length) {
        deleting = true;
        timer = window.setTimeout(tick, 2400);
        return;
      }
      if (deleting && charIdx === 0) {
        deleting = false;
        wordIdx = (wordIdx + 1) % TYPING_WORDS.length;
        timer = window.setTimeout(tick, 180);
        return;
      }
      charIdx += deleting ? -1 : 1;
      displayText = TYPING_WORDS[wordIdx].slice(0, charIdx);
      timer = window.setTimeout(tick, deleting ? 36 : 82);
    };

    timer = window.setTimeout(tick, 2600);
    return () => window.clearTimeout(timer);
  });
</script>

<span class="inline">{displayText}<span class="terminal-cursor" aria-hidden="true"></span></span>
