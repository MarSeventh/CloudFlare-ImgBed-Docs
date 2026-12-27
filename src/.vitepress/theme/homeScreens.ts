import { computed } from 'vue'
import { useData, withBase } from 'vitepress'

const hero = [
  { id: 'home', zh: '文件上传', en: 'File upload' },
  { id: 'files', zh: '移动端文件管理', en: 'Mobile file management' }
] as const

const workflow = [
  {
    id: 'welcome', zh: '上传首页', en: 'Home',
    description: {
      zh: '选一张喜欢的壁纸，配上自己的站点名称和图标。',
      en: 'Make the upload page yours with a wallpaper, site name and logo.'
    }
  },
  {
    id: 'upload', zh: '批量上传', en: 'Upload',
    description: {
      zh: '拖入整个文件夹，保留原有目录结构，随时查看每个文件的上传进度。',
      en: 'Drop in a folder, keep its structure and track each file as it uploads.'
    }
  },
  {
    id: 'manage', zh: '文件管理', en: 'Organize',
    description: {
      zh: '按目录、标签或存储渠道筛选文件，选中多个文件一起移动或下载。',
      en: 'Filter by folder, tag or storage provider, then move or download files together.'
    }
  },
  {
    id: 'detail', zh: 'AI 标注', en: 'AI tags',
    description: {
      zh: '上传后自动为图片添加标签和描述，方便日后按内容查找。',
      en: 'Generate tags and descriptions on upload so you can find images by content later.'
    }
  },
  {
    id: 'share', zh: '链接分享', en: 'Share',
    description: {
      zh: '复制文件直链，或把 Markdown、HTML 和 BBCode 直接粘贴到文章里。',
      en: 'Copy a direct link or embed files in a post with Markdown, HTML or BBCode.'
    }
  }
] as const

const screens = [...hero, ...workflow]
export type ScreenId = typeof screens[number]['id']

export function useHomeScreens() {
  const { lang } = useData()
  const english = computed(() => lang.value.startsWith('en'))
  const previews = computed(() => {
    const locale = english.value ? 'en' : 'zh'
    return screens.map(screen => ({
      id: screen.id,
      title: screen[locale],
      src: withBase(`/images/showcase/${locale}-${screen.id === 'files' ? 'manage-mobile' : screen.id}.webp`),
      thumbnail: 'description' in screen ? withBase(`/images/showcase/thumb-${locale}-${screen.id}.webp`) : undefined,
      portrait: 'description' in screen ? withBase(`/images/showcase/thumb-${locale}-${screen.id}-mobile.webp`) : undefined,
      mobile: 'description' in screen ? withBase(`/images/showcase/${locale}-${screen.id}-mobile.webp`) : undefined,
      description: 'description' in screen ? screen.description[locale] : undefined
    }))
  })

  return {
    english,
    previews,
    tour: computed(() => previews.value.filter(screen => screen.mobile))
  }
}
