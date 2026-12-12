import 'server-only'
import { readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'
import matter from 'gray-matter'
import { marked } from 'marked'

const DIR = join(process.cwd(), 'content', 'blog')

export type PostMeta = {
  slug: string
  title: string
  description: string
  date: string // ISO
  author: string
}

export type Post = PostMeta & { html: string }

function toMeta(slug: string, data: Record<string, unknown>): PostMeta {
  return {
    slug,
    title: String(data.title ?? slug),
    description: String(data.description ?? ''),
    date: String(data.date ?? ''),
    author: String(data.author ?? 'Alfalaq Consult'),
  }
}

export async function getPostSlugs(): Promise<string[]> {
  let files: string[] = []
  try {
    files = await readdir(DIR)
  } catch {
    return []
  }
  return files.filter((f) => f.endsWith('.md')).map((f) => f.replace(/\.md$/, ''))
}

export async function getAllPosts(): Promise<PostMeta[]> {
  const slugs = await getPostSlugs()
  const posts = await Promise.all(
    slugs.map(async (slug) => {
      const raw = await readFile(join(DIR, `${slug}.md`), 'utf8')
      const { data } = matter(raw)
      return toMeta(slug, data)
    }),
  )
  return posts.sort((a, b) => (a.date < b.date ? 1 : -1))
}

export async function getPost(slug: string): Promise<Post | null> {
  try {
    const raw = await readFile(join(DIR, `${slug}.md`), 'utf8')
    const { data, content } = matter(raw)
    const html = await marked.parse(content)
    return { ...toMeta(slug, data), html }
  } catch {
    return null
  }
}

export function formatDate(iso: string): string {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
  } catch {
    return iso
  }
}
