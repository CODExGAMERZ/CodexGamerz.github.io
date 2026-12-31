<script lang="ts">
  let filled = $state(false);

  function handleTap() {
    filled = !filled;
  }
</script>

<button
  type="button"
  onclick={handleTap}
  aria-pressed={filled}
  aria-label={filled ? 'Empty heart animation' : 'Fill heart with wave animation'}
  class="heart-btn"
  data-filled={filled ? 'true' : 'false'}
>
  <svg viewBox="0 0 24 24" class="w-4 h-4" aria-hidden="true">
    <defs>
      <clipPath id="liquid-heart-clip">
        <path
          d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
        />
      </clipPath>
      <linearGradient id="liquid-heart-grad" x1="0%" y1="100%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#FF0033" />
        <stop offset="100%" stop-color="#FF8A4C" />
      </linearGradient>
    </defs>

    <!-- Outline heart -->
    <path
      d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
      fill="none"
      stroke="#FF5C6C"
      stroke-width="1.6"
    />

    <!-- Clipped rising liquid wave (persistent node so CSS transition animates smoothly on tap/untap!) -->
    <g clip-path="url(#liquid-heart-clip)">
      <g class="wave-lift" data-filled={filled ? 'true' : 'false'}>
        <path
          class="wave-slosh"
          d="M-24 2 Q-18 -2 -12 2 T0 2 T12 2 T24 2 T36 2 T48 2 V30 H-24 Z"
          fill="url(#liquid-heart-grad)"
        />
      </g>
    </g>
  </svg>
</button>

<style>
  .heart-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 44px;
    min-height: 44px;
    border-radius: var(--radius-btn);
    background: transparent;
    border: 1px solid transparent;
    cursor: pointer;
    padding: 0;
    transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), border-color 180ms ease;
  }

  .heart-btn:active {
    transform: scale(0.9);
  }

  @media (hover: hover) and (pointer: fine) {
    .heart-btn:hover {
      transform: scale(1.1);
      border-color: rgba(255, 92, 108, 0.28);
    }
  }

  .wave-lift {
    transform: translateY(25px);
    transition: transform 440ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .wave-lift[data-filled='true'] {
    transform: translateY(0px);
  }

  @keyframes liquidSlosh {
    0% { transform: translateX(0); }
    100% { transform: translateX(-24px); }
  }

  .wave-lift[data-filled='true'] .wave-slosh {
    animation: liquidSlosh 1.8s linear infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    .wave-lift[data-filled='true'] .wave-slosh {
      animation: none;
    }
  }
</style>
