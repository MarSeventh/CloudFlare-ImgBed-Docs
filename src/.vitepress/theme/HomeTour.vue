<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useHomeScreens, type ScreenId } from './homeScreens'

const emit = defineEmits<{ preview: [id: ScreenId] }>()
const { english, tour } = useHomeScreens()
const selection = ref(0)
const active = computed(() => tour.value[selection.value])
const tabs = ref<HTMLButtonElement[]>([])

const deck = ref<HTMLElement>()
const expanded = ref(true)
let observer: IntersectionObserver | undefined

onMounted(() => {
  if (!deck.value || !('IntersectionObserver' in window)) return
  expanded.value = false
  observer = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio >= .25) {
      expanded.value = true
      observer?.disconnect()
    }
  }, { threshold: 0.25 })
  observer.observe(deck.value)
})

onUnmounted(() => observer?.disconnect())

// Keep the neighboring previews on either side when the gallery wraps.
function slot(index: number) {
  const count = tour.value.length
  const middle = Math.floor(count / 2)
  return (index - selection.value + count + middle) % count - middle
}

const origin = ref<number>()
let swiped = false

function startDrag(event: PointerEvent) {
  if (!event.isPrimary || event.button !== 0) return
  origin.value = event.clientX
  swiped = false
  const button = event.currentTarget as HTMLButtonElement
  button.setPointerCapture(event.pointerId)
}

function drag(event: PointerEvent) {
  if (origin.value === undefined || !event.isPrimary || !deck.value) return
  const offset = Math.max(-110, Math.min(110, (event.clientX - origin.value) * .65))
  deck.value.style.setProperty('--offset', offset + 'px')
}

function cancelDrag() {
  origin.value = undefined
  deck.value?.style.removeProperty('--offset')
}

function endDrag(event: PointerEvent) {
  if (origin.value === undefined || !event.isPrimary) return
  const delta = event.clientX - origin.value
  cancelDrag()
  swiped = Math.abs(delta) >= 8
  if (Math.abs(delta) < 36) return
  const next = selection.value + (delta < 0 ? 1 : -1)
  selection.value = (next + tour.value.length) % tour.value.length
}

function activate(index: number, event: MouseEvent) {
  if (swiped && event.detail) return
  if (index === selection.value) emit('preview', active.value.id)
  else selection.value = index
}

function selectTab(index: number) {
  selection.value = (index + tour.value.length) % tour.value.length
  tabs.value[selection.value]?.focus()
}
</script>

<template>
  <section class="home-tour" aria-labelledby="tour-title">
    <div class="home-section-wrap">
      <div class="tour-heading">
        <h2 id="tour-title">{{ english ? 'From upload to sharing' : '从上传到分享' }}</h2>
        <p aria-live="polite">
          <span v-for="screen in tour" :key="screen.id" :aria-hidden="active.id !== screen.id">
            {{ screen.description }}
          </span>
        </p>
      </div>
      <div class="tour-tabs" role="tablist" aria-labelledby="tour-title"
        :style="{ '--tab-count': tour.length, '--selected': selection }"
        @keydown.left.prevent="selectTab(selection - 1)" @keydown.right.prevent="selectTab(selection + 1)"
        @keydown.home.prevent="selectTab(0)" @keydown.end.prevent="selectTab(tour.length - 1)">
        <button v-for="(screen, index) in tour" :id="'tab-' + screen.id" :key="screen.id"
          ref="tabs" type="button" role="tab" aria-controls="tour-panel"
          :aria-selected="selection === index" :tabindex="selection === index ? 0 : -1"
          @click="selection = index">
          {{ screen.title }}
        </button>
      </div>
      <div id="tour-panel" ref="deck" role="tabpanel" :aria-labelledby="'tab-' + active.id"
        :class="{ collapsed: !expanded, dragging: origin !== undefined }">
        <button v-for="(screen, index) in tour" :key="screen.id" type="button"
          class="tour-preview" :data-slot="slot(index)" :aria-hidden="Math.abs(slot(index)) > 1"
          :tabindex="index === selection ? 0 : -1"
          :aria-haspopup="index === selection ? 'dialog' : undefined"
          :aria-label="index === selection ? (english ? 'Enlarge ' : '放大查看') + screen.title : screen.title"
          @pointerdown="startDrag" @pointermove="drag" @pointerup="endDrag" @pointercancel="cancelDrag"
          @click="activate(index, $event)">
          <picture>
            <source media="(max-width: 640px)" :srcset="screen.portrait" />
            <img :src="screen.thumbnail" decoding="async" :alt="screen.title" draggable="false" loading="lazy" fetchpriority="low" width="3824" height="1896" />
          </picture>
          <svg v-if="index === selection" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5" />
          </svg>
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.home-tour {
  padding-block: 162px 66px;
  overflow-x: clip;
}

.tour-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

.tour-heading p {
  display: grid;
  width: min(45%, 375px);
  font-size: 16px;
  line-height: 1.75;
  color: var(--vp-c-text-2);
  text-wrap: pretty;
}

/* Keep the tabs still when a translation wraps onto an extra line. */
.tour-heading span { grid-area: 1 / 1; align-self: center; }
.tour-heading span[aria-hidden="true"] { visibility: hidden; }

.tour-tabs {
  display: flex;
  gap: 6px;
  margin: 36px 0 20px;
}

.tour-tabs button {
  padding: 9px 18px;
  font-size: 14px;
  line-height: 1.6;
  border-radius: 30px;
  font-weight: 500;
  color: var(--vp-c-text-2);
  transition: background .2s, color .2s;
}

.tour-tabs button:hover { background: var(--vp-c-default-soft); }
.tour-tabs button[aria-selected="true"] {
  background: var(--vp-c-text-1);
  color: var(--vp-c-bg);
}

#tour-panel {
  position: relative;
  isolation: isolate;
  width: min(68%, 800px);
  aspect-ratio: 1912 / 948;
  margin: 40px auto 0;
  perspective: 1600px;
}

@media (prefers-reduced-motion: no-preference) {
  #tour-panel {
    translate: var(--offset, 0) 0;
    transition: translate .3s ease-out;
  }
  #tour-panel.dragging { transition: none; }
}

.tour-preview {
  position: absolute;
  inset: 0;
  padding: 5px;
  border-radius: 19px;
  background: color-mix(in srgb, var(--vp-c-bg) 90%, var(--vp-c-text-1));
  box-shadow: inset 0 0 0 1px var(--home-border), 0 28px 48px -26px #070b1b70;
  touch-action: pan-y pinch-zoom;
  user-select: none;
  transition: transform .68s cubic-bezier(.22, .88, .21, 1.08), opacity .42s, filter .42s;
}

.tour-preview img {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 15px;
  background: #0d0e11;
}

.tour-preview[data-slot="0"] {
  z-index: 2;
  cursor: zoom-in;
}

.tour-preview[data-slot="-1"] { --direction: -1; }
.tour-preview[data-slot="1"] { --direction: 1; }

.tour-preview:is([data-slot="-1"], [data-slot="1"]) {
  z-index: 1;
  transform: translate3d(calc(68% * var(--direction)), 7%, -200px)
             rotateY(calc(-16deg * var(--direction))) rotateZ(calc(6deg * var(--direction)));
  filter: brightness(.7) saturate(.75);
}

.tour-preview:is([data-slot="-2"], [data-slot="2"]) {
  opacity: 0;
  transform: translateY(10%) translateZ(-440px) scale(.78);
  pointer-events: none;
}

.tour-preview svg {
  position: absolute;
  right: 14px;
  bottom: 14px;
  width: 32px;
  padding: 7px;
  color: white;
  background: #080910aa;
  border-radius: 50%;
}

@media (hover: hover) {
  .tour-preview:is([data-slot="-1"], [data-slot="1"]):hover {
    filter: brightness(.96);
    transform: translate3d(calc(71% * var(--direction)), 4%, -180px)
               rotateY(calc(-12deg * var(--direction))) rotateZ(calc(4deg * var(--direction)));
  }
}

@media (prefers-reduced-motion: no-preference) {
  #tour-panel.collapsed .tour-preview {
    transform: translateY(25%) translateZ(-240px) rotateX(-12deg);
    opacity: 0;
    transition: none;
  }

  #tour-panel.collapsed .tour-preview[data-slot="0"] {
    transform: translateY(18%) translateZ(-80px);
  }
}

@media (max-width: 800px) {
  .tour-heading { flex-direction: column; align-items: start; gap: 12px; }
  .tour-heading p { width: 100%; font-size: 15px; }
  .tour-tabs { margin: 20px 0 16px; }
}

@media (max-width: 640px) {
  .home-tour { padding-block: 128px 20px; }
  .tour-tabs {
    position: relative;
    display: grid;
    grid-template-columns: repeat(var(--tab-count), minmax(0, 1fr));
    gap: 0;
    margin-inline: -8px;
    border-bottom: 1px solid var(--vp-c-divider);
  }

  .tour-tabs button {
    min-height: 44px;
    padding: 0;
    border-radius: 6px;
    font-size: clamp(12px, 3.4vw, 14px);
    white-space: nowrap;
  }

  .tour-tabs button:is(:hover, [aria-selected="true"]) {
    background: transparent;
    color: var(--vp-c-text-1);
  }

  .tour-tabs button[aria-selected="true"] { font-weight: 600; }

  .tour-tabs::after {
    content: '';
    position: absolute;
    bottom: -1px;
    left: 0;
    width: calc(100% / var(--tab-count));
    height: 2px;
    background: linear-gradient(var(--vp-c-text-1) 0 0) center / 2rem 100% no-repeat;
    transform: translateX(calc(var(--selected) * 100%));
    transition: transform .32s cubic-bezier(.22, .8, .25, 1);
  }

  .tour-heading p { font-size: 14px; }
  #tour-panel { width: min(76%, 290px); aspect-ratio: 430 / 880; margin-top: 28px; }
  .tour-preview { padding: 3px; }
  .tour-preview img { border-radius: 16px; }
  .tour-preview svg { right: 12px; bottom: 12px; width: 28px; }
}
</style>
