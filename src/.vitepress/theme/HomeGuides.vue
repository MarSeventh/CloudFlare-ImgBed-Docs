<script setup lang="ts">
import { useData, withBase } from 'vitepress'

const { frontmatter, lang } = useData()
const sample = (name: string) => withBase(`/images/showcase/${name}.webp`)

function illuminate(event: PointerEvent) {
  if (event.pointerType !== 'mouse') return
  const card = event.currentTarget as HTMLElement
  const box = card.getBoundingClientRect()
  card.style.setProperty('--light-x', event.clientX - box.left + 'px')
  card.style.setProperty('--light-y', event.clientY - box.top + 'px')
}
</script>

<template>
  <div class="guides">
    <a v-for="guide in frontmatter.guides" :key="guide.art" class="guide-card"
      :href="withBase(guide.link)" @pointermove="illuminate">
      <div class="stage" aria-hidden="true">
        <svg viewBox="0 0 260 148" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <g v-if="guide.art === 'deploy'" class="terminal">
            <rect x="37" y="30" width="186" height="91" rx="10" fill="#1a1c22" stroke="#454953" />
            <path d="M38 51H222" stroke="#33373d" />
            <path d="M50 41h.1m8 0h.1m8 0h.1" stroke="#93969f" stroke-width="4" />
            <text x="50" y="78" font-family="monospace" font-size="12" fill="#e0e3e7">
              <tspan fill="#85d4ba">$ </tspan>docker compose up -d
            </text>
            <path class="cursor" stroke="#9ae5cb" stroke-width="6" stroke-linecap="butt" d="M54 91v11" />
          </g>

          <g v-else-if="guide.art === 'storage'">
            <path id="routes" d="M60 45Q60 97 130 96M130 47V96M200 45Q200 97 130 96"
              stroke="currentColor" opacity=".2" />
            <use class="signal" href="#routes" stroke="#839df8" stroke-width="2" stroke-dasharray="7 52" />
            <g v-for="(icon, i) in ['telegram', 'cloudflare', 'aws-dark']" :key="icon"
              :transform="`translate(${40 + 70 * i} 22)`">
              <rect width="40" height="40" rx="11" fill="#202329" stroke="#44474e" />
              <image :href="withBase('/images/providers/' + icon + '.svg')" x="7" y="7" width="26" height="26" />
            </g>
            <g transform="translate(109 84)" stroke="#cdd9ff" stroke-width="1.6">
              <rect width="42" height="42" rx="12" fill="#27355c" stroke="#6a85ce" />
              <ellipse cx="21" cy="14" rx="10" ry="4" />
              <path d="M11 14v14c0 5.5 20 5.5 20 0V14M11 21c0 5.5 20 5.5 20 0" />
            </g>
          </g>

          <g v-else-if="guide.art === 'theme'">
            <clipPath id="theme-window"><rect x="54" y="24" width="152" height="95" rx="9" /></clipPath>
            <g clip-path="url(#theme-window)">
              <image :href="sample('milkyway')" x="54" y="24" width="152" height="95" preserveAspectRatio="xMidYMid slice" />
              <image class="alternate" :href="sample('fuji')" x="54" y="24" width="152" height="95" preserveAspectRatio="xMidYMid slice" />
              <path d="M54 31H206" stroke="#17191e" stroke-width="16" />
              <path d="M64 31h.1m6 0h.1m6 0h.1" stroke="#b4b6c3" stroke-width="2.6" />
            </g>
            <rect x="54" y="24" width="152" height="95" rx="9" stroke="#a3acbd" stroke-opacity=".45" />
            <rect x="80" y="102" width="100" height="28" rx="14" fill="#202125" stroke="#50525c" />
            <circle v-for="(color, i) in ['#91acfc','#b5a5ff','#efafb6','#f6c290','#9dddc6']" :key="color"
              :cx="96 + i * 17" cy="116" r="6" :fill="color" />
          </g>

          <g v-else-if="guide.art === 'security'">
            <defs>
              <linearGradient id="shield" x2=".7" y2="1">
                <stop stop-color="#b1caff" /><stop offset=".55" stop-color="#556ba3" /><stop offset="1" stop-color="#2c3967" />
              </linearGradient>
            </defs>
            <g stroke="currentColor" opacity=".25">
              <circle cx="130" cy="74" r="56" stroke-dasharray="1 6" />
              <circle class="radar" cx="130" cy="74" r="68" stroke-dasharray="12 15 1 5 1 5" />
            </g>
            <path fill="url(#shield)" stroke="#accbff" stroke-width="1.5" d="M130 30Q148 41 164 43V72Q164 101 130 118Q96 101 96 72V43Q112 41 130 30Z" />
            <path class="check" stroke="#f7faff" stroke-width="4.5" d="m116 74 10 10 18-21" />
          </g>

          <g v-else-if="guide.art === 'upload'">
            <rect x="33" y="44" width="194" height="61" rx="13" fill="#212327" stroke="#434650" />
            <clipPath id="transfer-photo"><rect x="43" y="54" width="41" height="41" rx="7" /></clipPath>
            <image :href="sample('ocean')" x="43" y="54" width="41" height="41" clip-path="url(#transfer-photo)" preserveAspectRatio="xMidYMid slice" />
            <text x="95" y="70" fill="white" font-size="12">Ocean.jpg</text>
            <path d="M95 86H212" stroke="#41434c" stroke-width="4" />
            <path class="progress" d="M95 86H178" stroke="#80bcff" stroke-width="4" />
            <path d="M207 72V60m-5 5 5-5 5 5" stroke="#97c9ff" stroke-width="1.5" />
          </g>

          <g v-else-if="guide.art === 'organize'">
            <clipPath id="print-crop"><rect x="93" y="24" width="74" height="100" rx="8" /></clipPath>
            <g v-for="photo in ['forest','kyoto','starlight']" :key="photo" class="photo" :class="photo">
              <rect x="92" y="23" width="76" height="102" rx="9" fill="#c5c8d4" />
              <image :href="sample(photo)" x="93" y="24" width="74" height="100"
                clip-path="url(#print-crop)" preserveAspectRatio="xMidYMid slice" />
            </g>
          </g>

          <g v-else-if="guide.art === 'resize'">
            <image :href="sample('dolomites')" x="56" y="25" width="148" height="98" preserveAspectRatio="xMidYMid slice" />
            <path d="M56 25H204V123H56Z M79 35H181V113H79Z" fill="#0008" fill-rule="evenodd" />
            <g class="crop" stroke="white">
              <path d="M79 35H181V113H79Z" />
              <path d="M79 45V35H89M171 35H181V45M181 103V113H171M89 113H79V103" stroke-width="3" />
              <path d="M113 35V113M147 35V113M79 61H181M79 87H181" opacity=".32" />
            </g>
          </g>

          <g v-else-if="guide.art === 'ai'">
            <clipPath id="ai-crop"><rect x="43" y="25" width="112" height="98" rx="10" /></clipPath>
            <image :href="sample('starlight')" x="43" y="25" width="112" height="98" clip-path="url(#ai-crop)" preserveAspectRatio="xMidYMid slice" />
            <path class="scan" d="M44 75H154" stroke="#d7edff" stroke-width="2" />
            <g v-for="(tag, i) in (lang.startsWith('en') ? ['Milky Way','Mountains'] : ['银河','雪山'])"
              :key="tag" :transform="`translate(${132 + i * 10} ${43 + i * 32})`">
              <rect width="87" height="25" rx="8" fill="#272736" stroke="#565368" />
              <path fill="#c6beff" d="M14 5Q14 12 21 12Q14 12 14 20Q14 12 7 12Q14 12 14 5" />
              <text x="26" y="17" fill="#eeeaff" font-size="11">{{ tag }}</text>
            </g>
          </g>
        </svg>
      </div>
      <h3>{{ guide.title }} <span aria-hidden="true">↗</span></h3>
      <p>{{ guide.details }}</p>
    </a>
  </div>
</template>

<style scoped>
.guides {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.guide-card {
  position: relative;
  isolation: isolate;
  padding: 8px 8px 20px;
  border-radius: 20px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--home-border);
  transition: transform .35s, border-color .35s;
}

.guide-card::before {
  content: '';
  position: absolute;
  inset: -1px;
  z-index: -1;
  border-radius: inherit;
  opacity: 0;
  background: radial-gradient(160px circle at var(--light-x, 50%) var(--light-y, 0%), #a1b6ff38, transparent);
  transition: opacity .3s;
}

.stage {
  border-radius: 13px;
  overflow: hidden;
  color: #66708f;
  background: radial-gradient(ellipse at center, #e3e7f1, #fdfdfd);
  box-shadow: inset 0 0 0 1px var(--home-border);
}

.dark .stage {
  color: #d4d9ef;
  background: radial-gradient(ellipse at center, #1a1d25, #0a0b0e);
}

.stage svg { width: 100%; display: block; }

h3 {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 10px 6px;
  font-size: 17px;
  font-weight: 550;
  line-height: 1.4;
}

h3 span {
  color: var(--vp-c-text-2);
  font-size: 15px;
  transition: transform .3s;
}

p {
  color: var(--vp-c-text-2);
  line-height: 1.6;
  font-size: 13px;
  padding: 0 10px;
  text-wrap: pretty;
}

.photo, .crop, .radar {
  transform-origin: 130px 74px;
  transition: transform .55s cubic-bezier(.2,.84,.23,1.15);
}

.forest { transform: translate(-35px, 6px) rotate(-13deg); }
.kyoto { transform: translate(35px, 6px) rotate(13deg); }
.alternate { opacity: 0; transition: opacity .6s; }
.scan { filter: drop-shadow(0 0 4px #9ad3ff); }

.guide-card:is(:hover, :focus-visible) {
  border-color: color-mix(in srgb, #8a9ad0 52%, transparent);
}

.guide-card:is(:hover, :focus-visible)::before,
.guide-card:is(:hover, :focus-visible) .alternate { opacity: 1; }

@media (prefers-reduced-motion: no-preference) {
  .guide-card:is(:hover, :focus-visible) { transform: translateY(-4px); }
  .guide-card:is(:hover, :focus-visible) h3 span { transform: translate(2px,-2px); }
  .guide-card:is(:hover, :focus-visible) .forest { transform: translate(-54px, 8px) rotate(-21deg); }
  .guide-card:is(:hover, :focus-visible) .kyoto { transform: translate(54px, 8px) rotate(21deg); }
  .guide-card:is(:hover, :focus-visible) .crop { transform: scale(1.19); }
  .guide-card:is(:hover, :focus-visible) .radar { transform: rotate(95deg); }
  .guide-card:is(:hover, :focus-visible) .check { animation: draw .6s ease-out; }
  .guide-card:is(:hover, :focus-visible) .progress { animation: draw 1.3s ease; }
  .guide-card:is(:hover, :focus-visible) .cursor { animation: blink 1.4s steps(2) infinite; }
  .guide-card:is(:hover, :focus-visible) .signal { animation: signal 3s linear infinite; }
  .guide-card:is(:hover, :focus-visible) .scan { animation: scan 3s ease-in-out infinite alternate; }
}

@keyframes blink { 50% { opacity: 0; } }
@keyframes signal { to { stroke-dashoffset: -59; } }
@keyframes scan { from { transform: translateY(-39px); } to { transform: translateY(38px); } }
@keyframes draw { from { stroke-dasharray: 0 100; } to { stroke-dasharray: 100 100; } }

@media (max-width: 1023px) {
  .guides { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .stage svg { max-height: 165px; }
}

@media (max-width: 600px) {
  .guides { gap: 10px; }
  .guide-card { padding: 5px 5px 14px; border-radius: 16px; }
  .stage { border-radius: 11px; }
  h3 { font-size: 15px; padding: 11px 6px 4px; }
  h3 span { font-size: 12px; }
  p { font-size: 12px; padding-inline: 6px; }
}

@media (max-width: 359px) {
  .guides { grid-template-columns: 1fr; }
}
</style>
