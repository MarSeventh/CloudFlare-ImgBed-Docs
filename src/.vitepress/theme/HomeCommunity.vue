<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, shallowRef } from 'vue'
import { useData, withBase } from 'vitepress'
import { VPImage } from 'vitepress/theme'

type Member = { name: string; url: string; image: string }
type Community = { sponsors: Member[]; contributors: Member[] }

const { lang } = useData()
const english = computed(() => lang.value.startsWith('en'))
const section = ref<HTMLElement>()
const visible = ref(false)
const paused = ref(false)
const community = shallowRef<Community>()
const failed = ref(false)
let observer: IntersectionObserver | undefined

// Use the partner order, wordmarks and destinations in the main repository README.
const partners = [
  { id: 'cloudflare', name: 'Cloudflare', url: 'https://www.cloudflare.com/' },
  { id: 'openai', name: 'OpenAI', url: 'https://openai.com/' },
  { id: 'qoder', name: 'Qoder', url: 'https://qoder.com/' },
  { id: 'edgeone', name: 'EdgeOne', url: 'https://edgeone.ai/?from=github' },
  { id: 'hncloud', name: '华纳云', en: 'HuaNa Cloud', url: 'https://www.hncloud.com/activity/activity_2026summer.html?k=MarSeventh' },
  { id: 'svyun', name: '速维云', en: 'SuWei Cloud', url: 'https://www.svyun.com/recommend/AELZ0UeMz8K11Zg7pEXC' },
  { id: 'linuxdo', name: 'Linux DO', url: 'https://linux.do/t/topic/2578561' }
]

function logo(id: string) {
  const base = `/images/partners/${id}-logo`
  if (id === 'linuxdo') return { light: `${base}-light.png`, dark: `${base}.png` }
  const extension = id === 'qoder' ? 'svg' : 'png'
  return { light: `${base}.${extension}`, dark: `${base}-dark.${extension}` }
}

const rows = computed(() => {
  if (!community.value) return []
  const { sponsors, contributors } = community.value
  // Space the sponsors evenly through the three rows as the lists grow.
  const people = [...contributors]
  const spacing = (sponsors.length + contributors.length) / sponsors.length
  sponsors.forEach((person, index) => {
    people.splice(Math.floor(index * spacing), 0, person)
  })
  const size = Math.ceil(people.length / 3)
  return [people.slice(0, size), people.slice(size, size * 2), people.slice(size * 2)]
})

function memberLabel(person: Member) {
  const sponsor = person.url.startsWith('https://afdian.com/')
  const role = sponsor
    ? (english.value ? 'Sponsor' : '赞助者')
    : (english.value ? 'Contributor' : '贡献者')
  return `${person.name} · ${role}`
}

async function loadMembers() {
  try {
    const response = await fetch(withBase('/community.json'))
    if (!response.ok) throw new Error(String(response.status))
    community.value = await response.json()
  } catch {
    failed.value = true
  }
}

onMounted(() => {
  if (!section.value || !('IntersectionObserver' in window)) {
    visible.value = true
    loadMembers()
    return
  }

  let requested = false
  observer = new IntersectionObserver(([entry]) => {
    visible.value = entry.isIntersecting
    if (visible.value && !requested) {
      requested = true
      loadMembers()
    }
  })
  observer.observe(section.value)
})

onUnmounted(() => observer?.disconnect())
</script>

<template>
  <section id="community" ref="section" class="community" :class="{ stopped: paused || !visible }"
    :aria-label="english ? 'Community' : '项目社区'">
    <h2>{{ english ? 'Partners' : '合作伙伴' }}</h2>
    <div class="lane partners">
      <div class="track">
        <div v-for="copy in 2" :key="copy" class="group" :aria-hidden="copy === 2">
          <a v-for="partner in partners" :key="partner.id" :href="partner.url"
            target="_blank" rel="noopener noreferrer" :tabindex="copy === 2 ? -1 : 0">
            <VPImage :image="logo(partner.id)" :alt="english && partner.en ? partner.en : partner.name"
              width="124" height="28" :loading="visible ? 'eager' : 'lazy'" decoding="async" />
          </a>
        </div>
      </div>
    </div>

    <h2>{{ english ? 'Sponsors and contributors' : '赞助者与贡献者' }}</h2>
    <div v-if="!failed" class="portraits">
      <div v-for="(row, index) in rows" :key="index" class="lane">
        <div class="track">
          <div v-for="copy in 2" :key="copy" class="group" :aria-hidden="copy === 2">
            <a v-for="person in row" :key="person.url" :href="person.url" :title="memberLabel(person)"
              target="_blank" rel="noopener noreferrer" :tabindex="copy === 2 ? -1 : 0">
              <img :src="person.image" :alt="person.name" width="52" height="52" decoding="async" />
            </a>
          </div>
        </div>
      </div>
    </div>
    <div class="actions">
      <a href="https://afdian.com/a/marseventh" target="_blank" rel="noopener noreferrer">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 5.5a5.5 5.5 0 0 0-7.8 0l-.7.8-.7-.8a5.5 5.5 0 0 0-7.8 7.8l8.5 8 8.5-8a5.5 5.5 0 0 0 0-7.8Z" /></svg>
        {{ english ? 'Sponsor' : '赞助项目' }}
      </a>
      <a :href="withBase(english ? '/en/about/contribute.html' : '/about/contribute.html')">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7-5 5 5 5M17 7l5 5-5 5M14 4l-4 16" /></svg>
        {{ english ? 'Contribute' : '参与贡献' }}
      </a>
      <button type="button" :aria-label="paused ? (english ? 'Resume scrolling' : '继续滚动') : (english ? 'Pause scrolling' : '暂停滚动')"
        @click="paused = !paused">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path v-if="paused" d="M7 5v14l12-7Z" />
          <path v-else d="M8 5v14M16 5v14" stroke-width="3" />
        </svg>
      </button>
    </div>
  </section>
</template>

<style scoped>
.community {
  --avatar: clamp(44px, 4.2vw, 54px);
  scroll-margin-top: calc(var(--vp-nav-height) + 24px);
  max-width: 1100px;
  margin: clamp(68px, 8vw, 120px) auto 0;
  text-align: center;
}

h2 {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  font-size: 18px;
  font-weight: 550;
  line-height: 1.5;
  margin-bottom: 22px;
}

h2::before, h2::after {
  content: '';
  height: 1px;
  width: min(16%, 148px);
  background: linear-gradient(90deg, transparent, var(--vp-c-divider));
}

h2::after { transform: scaleX(-1); }
.partners { margin-bottom: 52px; }
.portraits { min-height: calc(3 * (var(--avatar) + 18px)); }

.lane {
  container-type: inline-size;
  overflow: hidden;
  mask-image: linear-gradient(90deg, transparent, black 12% 88%, transparent);
}

.track, .group { display: flex; align-items: center; }
.track { width: max-content; }
.group {
  min-width: 100cqw;
  justify-content: space-around;
  flex-shrink: 0;
}

.group a {
  display: grid;
  place-items: center;
  padding: 9px clamp(8px, 1vw, 14px);
  border-radius: 50%;
}

.group img {
  display: block;
  width: var(--avatar);
  height: var(--avatar);
  border-radius: 50%;
  object-fit: cover;
  background: var(--vp-c-bg-soft);
  transition: transform .25s, opacity .25s;
}

.partners a { padding: 12px clamp(18px, 2.2vw, 34px); border-radius: 10px; }
.partners :deep(.VPImage) {
  width: clamp(108px, 10vw, 134px);
  height: auto;
  border-radius: 0;
  background: transparent;
  object-fit: contain;
}

@media (prefers-reduced-motion: no-preference) {
  .track { animation: drift 62s linear infinite; }
  .portraits .lane:first-child .track { animation-direction: reverse; animation-delay: -13s; }
  .portraits .lane:nth-child(2) .track { animation-duration: 70s; animation-delay: -3s; }
  .portraits .lane:last-child .track { animation-direction: reverse; animation-delay: -37s; }
  .stopped .track { animation-play-state: paused; }

  @media (hover: hover) {
    .lane:hover .track { animation-play-state: paused; }
    .group a:hover img { transform: scale(1.1); }
  }
}

@keyframes drift {
  to { transform: translateX(-50%); }
}

.community :is(a, button):focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: -3px;
}

.lane:has(:focus-visible) { mask: none; overflow-x: auto; }
.lane:has(:focus-visible) .track { animation: none; }
.lane:has(:focus-visible) .group[aria-hidden="true"] { display: none; }

.actions {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 18px;
  margin-top: 22px;
  font-size: 14px;
  color: var(--vp-c-text-2);
}

.actions a, .actions button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 44px;
  padding: 0 6px;
  border-radius: 8px;
}

.actions button { width: 44px; }
.actions :is(a, button):hover { color: var(--vp-c-text-1); }
.actions svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.7;
}

@media (max-width: 639px) {
  h2 { font-size: 16px; margin-bottom: 14px; }
  .partners { margin-bottom: 36px; }
  .actions { gap: 10px; margin-top: 14px; }
}

@media (prefers-reduced-motion: reduce) {
  .lane { mask: none; }
  .track { width: 100%; }
  .group { width: 100%; flex-wrap: wrap; justify-content: center; }
  .portraits { display: flex; flex-wrap: wrap; justify-content: center; }
  .portraits :is(.lane, .track, .group:first-child) { display: contents; }
  .group[aria-hidden="true"], .actions button { display: none; }
}
</style>
