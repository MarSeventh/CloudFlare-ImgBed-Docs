<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { withBase } from 'vitepress'
import { useHomeScreens, type ScreenId } from './homeScreens'

const { english, previews, tour } = useHomeScreens()
const viewer = ref<HTMLDialogElement>()
const current = ref(0)
const active = computed(() => previews.value[current.value])

const cards = computed(() => tour.value.filter(screen => screen.id !== 'detail'))
const wall = ref<HTMLElement>()
const visible = ref(true)
const viewing = ref(false)
let observer: IntersectionObserver | undefined

onMounted(() => {
  if (!wall.value || !('IntersectionObserver' in window)) return
  observer = new IntersectionObserver(([entry]) => {
    visible.value = entry.isIntersecting
  })
  observer.observe(wall.value)
})

onUnmounted(() => observer?.disconnect())

function preview(id: ScreenId) {
  current.value = previews.value.findIndex(screen => screen.id === id)
  viewing.value = true
  viewer.value?.showModal()
}

defineExpose({ preview })

function step(direction: number) {
  const count = previews.value.length
  current.value = (current.value + direction + count) % count
}

let startX = 0
let startY = 0
function startSwipe(event: TouchEvent) {
  startX = event.touches[0].clientX
  startY = event.touches[0].clientY
}

function finishSwipe(event: TouchEvent) {
  if (event.touches.length) return
  const dx = event.changedTouches[0].clientX - startX
  const dy = event.changedTouches[0].clientY - startY
  if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.5) {
    step(dx < 0 ? 1 : -1)
  }
}
</script>

<template>
  <section class="showcase"
    :aria-label="english ? 'Product preview' : '项目预览'">
    <div ref="wall" class="wall" :class="{ paused: !visible || viewing }">
      <div class="mosaic">
        <button v-for="screen in cards" :key="screen.id" type="button"
          class="frame" :class="screen.id" aria-haspopup="dialog"
          :aria-label="(english ? 'Enlarge ' : '放大查看') + screen.title"
          @click="preview(screen.id === 'manage' ? 'files' : screen.id)">
          <span class="viewport">
            <img :src="screen.portrait" alt="" draggable="false" decoding="async"
              :fetchpriority="screen.id === 'manage' ? 'high' : 'auto'" />
          </span>
          <svg v-if="screen.id === 'manage'" aria-hidden="true" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" stroke-width="1.6">
            <path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5" />
          </svg>
        </button>
        <div v-for="photo in ['ocean', 'dolomites', 'forest']" :key="photo"
          class="frame sample" :class="photo" aria-hidden="true">
          <img :src="withBase(`/images/showcase/${photo}.webp`)" alt="" draggable="false" />
        </div>
      </div>
    </div>

    <dialog ref="viewer" @close="viewing = false" class="sky-viewer" :aria-label="active.title" @click.self="viewer?.close()"
      @keydown.left.prevent="step(-1)" @keydown.right.prevent="step(1)"
      @touchstart.passive="startSwipe" @touchend.passive="finishSwipe">
      <button type="button" class="close" :aria-label="english ? 'Close' : '关闭'" @click="viewer?.close()">
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 5l14 14M5 19 19 5" /></svg>
      </button>
      <picture v-if="viewing" :key="active.id">
        <source v-if="active.mobile" media="(max-width: 640px)" :srcset="active.mobile" />
        <img :src="active.src" :alt="active.title" />
      </picture>
      <div class="controls">
        <button type="button" :aria-label="english ? 'Previous screenshot' : '上一张'" @click="step(-1)">
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m15 5-7 7 7 7" /></svg>
        </button>
        <p aria-live="polite">{{ active.title }}</p>
        <button type="button" :aria-label="english ? 'Next screenshot' : '下一张'" @click="step(1)">
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7" /></svg>
        </button>
      </div>
    </dialog>
  </section>
</template>

<style scoped>
.showcase {
  position: relative;
  order: 2;
  width: 47%;
  aspect-ratio: 5 / 4;
  isolation: isolate;
  container-type: inline-size;
}

.wall {
  position: absolute;
  inset: -16% -23% -16% -10%;
  overflow: hidden;
  mask-image: linear-gradient(transparent, black 19% 81%, transparent);
}

.mosaic {
  position: absolute;
  inset: 0;
  mask-image: linear-gradient(90deg, transparent 3%, black 26% 77%, transparent);
}

.frame {
  --pad: 1cqw;
  --radius: 2.8cqw;
  position: absolute;
  width: 58cqw;
  height: 57cqw;
  padding: var(--pad);
  border-radius: var(--radius);
  background: linear-gradient(145deg, #232738, #12141e);
  box-shadow: inset 0 0 0 1px #ffffff30, 0 1cqw 3cqw #05061047;
  opacity: .72;
  transition: opacity .35s ease;
}

button.frame { cursor: zoom-in; }

.viewport, .sample img {
  display: block;
  overflow: hidden;
  width: 100%;
  height: 100%;
  border-radius: calc(var(--radius) - var(--pad));
  background: #0d0e11;
}

.viewport img {
  display: block;
  width: 100%;
  transform: translateY(-29%);
}

.sample img { object-fit: cover; }

.manage {
  left: calc(50% - 29cqw);
  top: calc(50% - 37cqw);
  height: 74cqw;
  opacity: 1;
  background: linear-gradient(150deg, #464a5c, #151724 55%, #282a39);
  box-shadow: inset 0 0 0 1px #ffffff45, 0 2cqw 5cqw #03051066;
}

html:not(.dark) .frame {
  background: #ffffffbf;
  box-shadow: inset 0 0 0 1px #fff, 0 1cqw 3cqw #2c426124;
}

html:not(.dark) .manage {
  background: white;
  box-shadow: 0 0 0 1px #56678a12, 0 2cqw 5cqw #2c42613d;
}

.manage img { transform: none; }
.manage svg {
  position: absolute;
  bottom: 2.6cqw;
  right: 2.6cqw;
  width: max(26px, 5.6cqw);
  padding: max(5px, 1.2cqw);
  color: white;
  background: #080910bd;
  border-radius: 50%;
  opacity: 0;
  transition: opacity .2s;
}

.ocean, .welcome { right: calc(50% + 31.3cqw); }
.share, .upload { left: calc(50% + 31.3cqw); }
.ocean { bottom: calc(50% + 12cqw); }
.welcome { top: calc(50% - 10cqw); height: 65cqw; }
.welcome img { transform: translateY(-23%); }
.share { bottom: calc(50% - 7cqw); }
.upload { top: calc(50% + 9cqw); }
.forest, .dolomites { left: calc(50% - 29cqw); height: 32cqw; }
.forest { bottom: calc(50% + 39.3cqw); }
.dolomites { top: calc(50% + 39.3cqw); }

.dolomites img { object-position: center bottom; }

.showcase button:focus-visible {
  outline: 2px solid white;
  outline-offset: 3px;
}

.frame:focus-visible, .manage:focus-visible svg { opacity: 1; }

@media (hover: hover) {
  button.frame:hover, .manage:hover svg { opacity: 1; }
}

@media (prefers-reduced-motion: no-preference) {
  .manage { animation: rise .8s cubic-bezier(.2,.8,.25,1) backwards; }
  .frame:not(.manage) { animation: unfold .85s .22s cubic-bezier(.2,.8,.25,1) backwards; }
  .ocean, .welcome { --offset-x: 15cqw; }
  .upload, .share { --offset-x: -15cqw; }
  .forest { --offset-y: 12cqw; }
  .dolomites { --offset-y: -12cqw; }

  .manage img { animation: browse 9s 1s ease-in-out infinite alternate; }
  .paused .manage img, .manage:is(:hover, :focus-visible) img { animation-play-state: paused; }
}

@keyframes rise {
  from { opacity: 0; transform: translateY(8cqw) scale(.95); }
}

@keyframes unfold {
  from { opacity: 0; transform: translate(var(--offset-x, 0), var(--offset-y, 0)); }
}

@keyframes browse {
  0%, 12% { transform: translateY(0); }
  88%, 100% { transform: translateY(calc(72cqw - 100%)); }
}

.sky-viewer button svg {
  width: 21px;
  height: 21px;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
  fill: none;
}

:global(html:has(.sky-viewer[open])) {
  overflow: hidden;
}

.sky-viewer {
  position: fixed;
  touch-action: pan-y pinch-zoom;
  inset: 0;
  width: 100%;
  max-width: none;
  height: 100%;
  max-height: none;
  padding: 0;
  border: 0;
  margin: 0;
  background: transparent;
  color: white;
}

.sky-viewer::backdrop {
  background: #050608ee;

}

.sky-viewer[open] {
  display: grid;
  place-items: center;
}

.sky-viewer img {
  width: auto;
  max-width: 94vw;
  max-height: calc(100dvh - 160px);
  border-radius: 10px;
}

.sky-viewer button {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: #ffffff12;
}

.sky-viewer button:hover { background: #ffffff26; }

.close {
  position: absolute;
  top: 16px;
  right: 16px;
}

.controls {
  position: absolute;
  bottom: 18px;
  display: flex;
  align-items: center;
  gap: 14px;
}

.controls p {
  min-width: 8em;
  max-width: 48vw;
  font-size: 14px;
  text-align: center;
}

@media (max-width: 959px) {
  .showcase {
    width: min(96%, 500px);
    margin-block: 64px 36px;
  }

  .wall { inset-inline: -18%; }
}
</style>
