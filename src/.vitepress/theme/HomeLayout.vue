<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData, withBase } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import HomeVisual from './HomeVisual.vue'
import HomeTour from './HomeTour.vue'
import HomeGuides from './HomeGuides.vue'
import HomeCommunity from './HomeCommunity.vue'

const visual = ref<InstanceType<typeof HomeVisual>>()
const { lang } = useData()
const copy = computed(() => lang.value.startsWith('en') ? {
  storage: 'Connect your storage',
  featuresTitle: 'Explore the docs',
  allFeatures: 'All features',
  closingAction: 'Quick start',
  guide: '/en/guide/quick-start.html',
  features: '/en/guide/features.html'
} : {
  storage: '连接你熟悉的存储',
  featuresTitle: '使用指南',
  allFeatures: '全部功能',
  closingAction: '快速开始',
  guide: '/guide/quick-start.html',
  features: '/guide/features.html'
})

const providers: { name: string; icon: string; darkIcon?: string }[] = [
  { name: 'Telegram', icon: 'telegram' },
  { name: 'Cloudflare R2', icon: 'cloudflare' },
  { name: 'S3', icon: 'aws', darkIcon: 'aws-dark' },
  { name: 'Discord', icon: 'discord' },
  { name: 'Hugging Face', icon: 'hugging-face' },
  { name: 'WebDAV', icon: 'webdav' }
]
</script>

<template>
  <DefaultTheme.Layout>
    <template #home-hero-image>
      <HomeVisual ref="visual" />
    </template>

    <template #home-features-before>
      <div class="home-channels">
        <div class="home-storage">
          <p>{{ copy.storage }}</p>
          <ul>
            <li v-for="provider in providers" :key="provider.icon">
              <span class="home-storage-icon" :class="`storage-icon-${provider.icon}`" aria-hidden="true">
                <img
                  class="home-storage-logo monochrome"
                  :src="withBase(`/images/providers/${provider.icon}.svg`)"
                  alt=""
                  width="24"
                  height="24"
                />
                <img
                  class="home-storage-logo brand"
                  :class="{ 'light-icon': provider.darkIcon }"
                  :src="withBase(`/images/providers/${provider.icon}.svg`)"
                  alt=""
                  width="24"
                  height="24"
                />
                <img
                  v-if="provider.darkIcon"
                  class="home-storage-logo brand dark-icon"
                  :src="withBase(`/images/providers/${provider.darkIcon}.svg`)"
                  alt=""
                  width="24"
                  height="24"
                />
              </span>
              <span>{{ provider.name }}</span>
            </li>
          </ul>
        </div>
      </div>
      <HomeTour @preview="visual?.preview($event)" />
      <div class="home-section-wrap">
        <div class="home-section-heading">
          <h2>{{ copy.featuresTitle }}</h2>
          <a class="home-text-link" :href="withBase(copy.features)">
            {{ copy.allFeatures }} <span aria-hidden="true">↗</span>
          </a>
        </div>
        <HomeGuides />
      </div>
    </template>

    <template #home-features-after>
      <div class="home-section-wrap">
        <div class="home-closing">
          <a class="home-start-link" :href="withBase(copy.guide)">
            {{ copy.closingAction }} <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
      <HomeCommunity />
    </template>
  </DefaultTheme.Layout>
</template>
