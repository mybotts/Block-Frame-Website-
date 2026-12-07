import { Client } from '@notionhq/client'
import type { Block, BlogPost, MarketplaceProduct } from './types'

const notion = new Client({
  auth: process.env.NOTION_TOKEN,
})

// Check if a URL is from Notion's expiring S3 hosts
export function isNotionHostedImage(url: string): boolean {
  return /prod-files-secure\.(s3|us-west-2)|prod-files\.secure\.notion\.static\.com|notion-static\.com|s3\.us-west-2\.amazonaws\.com|amazonaws\.com/.test(url);
}

// Our own public/ files are sometimes stored as raw GitHub links. The site
// already serves them, so map them to the local path: one less external host
// that can fail and leave an empty frame where the image should be.
const OWN_RAW_URL = /^https:\/\/raw\.githubusercontent\.com\/mybotts\/Block-Frame-Website-\/[^/]+\/public\/(.+)$/;

// Rewrite Notion-hosted image URLs to go through our proxy (which caches them long-term)
export function rewriteImageUrl(url: string): string {
  if (isNotionHostedImage(url)) {
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.blockframe.cloud';
    return `${baseUrl}/api/image-proxy?url=${encodeURIComponent(url)}`;
  }
  const own = OWN_RAW_URL.exec(url);
  if (own) return `/${own[1]}`;
  return url;
}

export function getPostsDatabaseId(): string {
  const id = process.env.NOTION_POSTS_DB_ID
  if (!id) throw new Error('Missing NOTION_POSTS_DB_ID')
  return id
}

export function getProductsDatabaseId(): string {
  const id = process.env.NOTION_PRODUCTS_DB_ID
  if (!id) throw new Error('Missing NOTION_PRODUCTS_DB_ID')
  return id
}

// Ensure we have the database
export async function validateDatabase(databaseId: string) {
  try {
    return await notion.databases.retrieve({ database_id: databaseId })
  } catch (error) {
    console.error('Failed to retrieve Notion database:', error)
    throw error
  }
}

// Helper to generate a simple block id if missing
const generateBlockId = (): string => `block-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

// Parse raw content (from Notion) into blocks array
export function parseBlocks(raw: string): Block[] {
  let blocks: Block[] = []
  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      blocks = parsed.map((b: any, idx: number) => {
        const type = b.type || 'text'
        const rawContent = b.content || ''
        // Stored blocks can hold expiring Notion URLs or raw GitHub links to our
        // own public/ files, so they get the same rewrite child blocks get.
        const content = type === 'image' || type === 'video' ? rewriteImageUrl(rawContent) : rawContent
        return {
          id: b.id || generateBlockId(),
          type,
          content,
          order: b.order ?? idx,
          language: b.language,
        }
      })
      return blocks
    }
  } catch (e) {
    // Not JSON; fallback
  }
  // Fallback: single text block
  return [{
    id: generateBlockId(),
    type: 'text',
    content: raw,
    order: 0,
  }]
}

// Serialize blocks array to JSON string for storage in Notion Content property
export function serializeBlocks(blocks: Block[]): string {
  return JSON.stringify(blocks)
}

// Query posts (with full pagination and deterministic secondary sort)
export async function queryPosts(
  filter: any,
  sorts: any[] = [
    { property: 'Date', direction: 'descending' as const },
    { timestamp: 'created_time', direction: 'descending' as const },
  ]
) {
  const dbId = getPostsDatabaseId()
  const results: any[] = []
  let cursor: string | undefined = undefined
  let hasMore = true

  while (hasMore) {
    const response: any = await notion.databases.query({
      database_id: dbId,
      filter,
      sorts,
      start_cursor: cursor,
      page_size: 100,
    })
    results.push(...response.results)
    hasMore = response.has_more
    cursor = response.next_cursor || undefined
  }
  return results
}

// Query products (with full pagination)
export async function queryProducts(
  filter: any,
  sorts: any[] = [{ property: 'Title', direction: 'descending' as const }]
) {
  const dbId = getProductsDatabaseId()
  const results: any[] = []
  let cursor: string | undefined = undefined
  let hasMore = true

  while (hasMore) {
    const response: any = await notion.databases.query({
      database_id: dbId,
      filter,
      sorts,
      start_cursor: cursor,
      page_size: 100,
    })
    results.push(...response.results)
    hasMore = response.has_more
    cursor = response.next_cursor || undefined
  }
  return results
}

// Create a post page
export async function createPostPage(properties: any) {
  const dbId = getPostsDatabaseId()
  return notion.pages.create({
    parent: { database_id: dbId },
    properties,
  })
}

// Update a post page
export async function updatePostPage(pageId: string, properties: any) {
  return notion.pages.update({
    page_id: pageId,
    properties,
  })
}

// Retrieve a single post page by ID
export async function retrievePostPage(pageId: string): Promise<any> {
  return await notion.pages.retrieve({ page_id: pageId })
}

// Create a product page
export async function createProductPage(properties: any) {
  const dbId = getProductsDatabaseId()
  return notion.pages.create({
    parent: { database_id: dbId },
    properties,
  })
}

// Update a page (used for approval)
export async function updatePage(pageId: string, properties: any) {
  return notion.pages.update({
    page_id: pageId,
    properties,
  })
}

// Fetch a post and ensure blocks are populated, optionally fetching children if Content empty
export async function fetchBlogPostWithBlocks(pageId: string): Promise<BlogPost> {
  const page = await retrievePostPage(pageId)
  const props = page.properties

  // Compute rawContent from Content property (concatenate all rich_text parts)
  const rawContent = props.Content && props.Content.rich_text && Array.isArray(props.Content.rich_text)
    ? props.Content.rich_text.map((t: any) => t.plain_text).join('')
    : ''

  let blocks: Block[] = []
  let contentHadBlocks = false
  if (rawContent) {
    blocks = parseBlocks(rawContent)
    // Check if Content prop had actual block JSON (not just plain text)
    try {
      const parsed = JSON.parse(rawContent)
      contentHadBlocks = Array.isArray(parsed) && parsed.length > 0 && parsed[0].type
    } catch {
      // Not JSON — plain text fallback, contentHadBlocks stays false
    }
  }

  // Fetch child blocks if:
  // - Content was empty (blocks.length === 0), OR
  // - Content had plain text but no structured blocks (need images/videos from children)
  const needsChildBlocks = blocks.length === 0 || !contentHadBlocks
  if (needsChildBlocks) {
    try {
      let cursor: string | null = null
      const allChildren: any[] = []
      do {
        const res = await notion.blocks.children.list({
          block_id: pageId,
          page_size: 100,
          start_cursor: cursor || undefined,
        })
        allChildren.push(...res.results)
        cursor = res.next_cursor
      } while (cursor != null)

      const childBlocks = allChildren.map((block: any, idx: number) => {
        let type: Block['type'] = 'text'
        let content = ''
        let language: string | undefined = undefined

        switch (block.type) {
          case 'paragraph':
            type = 'text'
            content = block.paragraph.rich_text.map((t: any) => t.plain_text).join('')
            break
          case 'heading_1':
          case 'heading_2':
          case 'heading_3':
            type = 'text'
            const level = block.type === 'heading_1' ? '# ' : block.type === 'heading_2' ? '## ' : '### '
            content = level + block[block.type].rich_text.map((t: any) => t.plain_text).join('')
            break
          case 'bulleted_list_item':
          case 'numbered_list_item':
            type = 'text'
            content = '- ' + block[block.type].rich_text.map((t: any) => t.plain_text).join('')
            break
          case 'image':
            type = 'image'
            const img = block.image
            const rawImageUrl = img.type === 'external' ? img.external.url : img.file.url
            content = rewriteImageUrl(rawImageUrl)
            break
          case 'video':
            type = 'video'
            const vid = block.video
            const rawVideoUrl = vid.type === 'external' ? vid.external.url : vid.file.url
            content = rewriteImageUrl(rawVideoUrl)
            break
          case 'code':
            type = 'code'
            content = block.code.rich_text.map((t: any) => t.plain_text).join('')
            language = block.code.language || undefined
            break
          case 'divider':
            content = '---'
            break
          case 'bookmark':
            type = 'bookmark';
            content = JSON.stringify({ url: block.bookmark.url, caption: block.bookmark.caption?.map((c: any) => c.plain_text).join('') || '' });
            break;
          case 'embed':
          case 'link_preview':
            type = 'html';
            content = `<!-- ${block.type} block -->`;
            break;
          default:
            type = 'html'
            content = `<!-- Unsupported block type: ${block.type} -->`
        }

        const blockObj: any = {
          id: block.id,
          type,
          content,
          order: idx,
        }
        if (language) blockObj.language = language
        return blockObj
      }).filter(b => b.content && b.content.length > 0)

      if (contentHadBlocks) {
        // Content had structured JSON blocks — use them as-is (child blocks already included)
        // blocks already set from parseBlocks above
      } else if (blocks.length > 0) {
        // Content had plain text — merge: text block first, then child blocks (images, videos, etc.)
        // Re-index child blocks to come after the text block
        const offset = blocks.length
        childBlocks.forEach((cb: any, i: number) => {
          cb.order = offset + i
        })
        blocks = [...blocks, ...childBlocks]
      } else {
        // No content at all — use child blocks only
        blocks = childBlocks
      }
    } catch (err) {
      console.warn('Failed to fetch child blocks for', pageId, err)
    }
  }

  // Build BlogPost
  const getText = (prop: any) => {
    if (!prop) return ''
    if (prop.title) return prop.title[0]?.plain_text || ''
    if (prop.rich_text) return prop.rich_text[0]?.plain_text || ''
    if (prop.number) return prop.number.toString()
    if (prop.select) return prop.select.name
    if (prop.date) return prop.date.start
    return ''
  }

  const title = getText(props.Title)
  const category = getText(props.Category)
  const categorySlug = category.toLowerCase().replace(/\s+/g, '-')
  const excerpt = getText(props.Excerpt) || ''
  const date = getText(props.Date) || (page as any).created_time?.split('T')[0] || new Date().toISOString().split('T')[0]
  const status = getText(props.Status).toLowerCase() as 'pending' | 'approved' | 'rejected'
  const author = getText(props.Author) || 'BlockFrameLabs'

  // Clean up blocks: remove frontmatter artifacts, duplicates, title-matching h1
  {
    const cleaned: Block[] = []
    let titleH1Skipped = false
    for (const block of blocks) {
      if (block.type === 'text' || block.type === 'markdown') {
        const content = block.content
        // Skip frontmatter text block (title:, description:, tags: on one line)
        if (/^title:/.test(content) && /description:/.test(content) && /tags:/.test(content)) {
          continue
        }
        // Skip consecutive duplicate text blocks
        if (cleaned.length > 0 && cleaned[cleaned.length - 1].type === block.type && cleaned[cleaned.length - 1].content === content) {
          continue
        }
        // Skip first h1 that matches the post title (avoids duplicate title rendering)
        if (content.startsWith('# ') && !titleH1Skipped) {
          const h1Text = content.replace(/^# /, '').trim()
          if (h1Text.toLowerCase() === title.toLowerCase()) {
            titleH1Skipped = true
            continue
          }
        }
      }
      cleaned.push(block)
    }
    blocks = cleaned
  }

  const contentString = blocks
    .filter(b => b.type === 'text' || b.type === 'markdown')
    .map(b => b.content)
    .join('\n\n')

  // Extract YouTube URL from post properties if present
  const youtubeUrl = props['YouTube URL']?.url || ''
  const youtubeId = props['YouTube ID']?.rich_text?.[0]?.plain_text || ''

  return {
    id: page.id,
    title,
    excerpt,
    category: category as 'AI News' | 'Guides',
    categorySlug,
    date,
    createdAt: (page as any).created_time || undefined,
    updatedAt: (page as any).last_edited_time || undefined,
    thumbnail: (() => {
      const raw = props.Thumbnail?.url || props.Thumbnail?.rich_text?.[0]?.plain_text || props.Thumbnail?.files?.[0]?.file?.url || props.Thumbnail?.files?.[0]?.external?.url || undefined;
      return raw ? rewriteImageUrl(raw) : '/images/ai-news-cover.jpg';
    })(),
    status,
    author,
    blocks,
    content: contentString,
    youtubeUrl,
    youtubeId,
  }
}

// Note: This is sync-only and cannot fetch child blocks.
// For full posts with child blocks (images, videos), use fetchBlogPostWithBlocks instead.
// The list endpoint uses this; individual post pages use fetchBlogPostWithBlocks.
export function notionPageToBlogPost(page: any): BlogPost {
  const props = page.properties
  const getText = (prop: any) => {
    if (!prop) return ''
    if (prop.title) return prop.title[0]?.plain_text || ''
    if (prop.rich_text) return prop.rich_text[0]?.plain_text || ''
    if (prop.number) return prop.number.toString()
    if (prop.select) return prop.select.name;
    if (prop.url) return prop.url
    if (prop.date) return prop.date.start
    return ''
  }

  const title = getText(props.Title)
  const category = getText(props.Category)
  const categorySlug = category.toLowerCase().replace(/\s+/g, '-')
  // For Content property, concatenate all rich_text parts to handle multi-paragraph storage
  const rawContent = props.Content && props.Content.rich_text && Array.isArray(props.Content.rich_text)
    ? props.Content.rich_text.map((t: any) => t.plain_text).join('')
    : (getText(props.Content) || '')

  let blocks: Block[] = []
  let contentHadBlocks = false
  if (rawContent) {
    blocks = parseBlocks(rawContent)
    try {
      const parsed = JSON.parse(rawContent)
      contentHadBlocks = Array.isArray(parsed) && parsed.length > 0 && parsed[0].type
    } catch {
      // Plain text
    }
  }

  // If Content had plain text (no block JSON), try to get YouTube thumbnail from child blocks
  // This is sync so we can't fetch children here — but we can use the Excerpt to provide a preview
  // The full post page (fetchBlogPostWithBlocks) handles child block fetching properly
  if (!contentHadBlocks && blocks.length === 0 && rawContent) {
    // Has plain text content but no blocks — create a single text block
    blocks = [{ id: 'content-text', type: 'text' as const, content: rawContent, order: 0 }]
  }

  // Backward compatible content string: concatenate text and markdown blocks
  const contentString = blocks
    .filter(b => b.type === 'text' || b.type === 'markdown')
    .map(b => b.content)
    .join('\n\n')

  return {
    id: page.id,
    title,
    excerpt: getText(props.Excerpt) || '',
    category: category as 'AI News' | 'Guides',
    categorySlug,
    date: getText(props.Date) || (page as any).created_time?.split('T')[0] || new Date().toISOString().split('T')[0],
    createdAt: (page as any).created_time || undefined,
    updatedAt: (page as any).last_edited_time || undefined,
    thumbnail: (() => {
      const raw = props.Thumbnail?.url || props.Thumbnail?.rich_text?.[0]?.plain_text || props.Thumbnail?.files?.[0]?.file?.url || props.Thumbnail?.files?.[0]?.external?.url || undefined;
      return raw ? rewriteImageUrl(raw) : '/images/ai-news-cover.jpg';
    })(),
    status: getText(props.Status).toLowerCase() as 'pending' | 'approved' | 'rejected',
    author: getText(props.Author) || 'BlockFrameLabs',
    blocks,
    content: contentString,
  }
}

// Helper to convert Notion page to MarketplaceProduct
export function notionPageToProduct(page: any): MarketplaceProduct {
  const props = page.properties
  const getText = (prop: any) => {
    if (!prop) return ''
    if (prop.title) return prop.title[0]?.plain_text || ''
    if (prop.rich_text) return prop.rich_text[0]?.plain_text || ''
    if (prop.url) return prop.url
    if (prop.select) return prop.select.name
    return ''
  }

  const title = getText(props.Title)

  return {
    id: page.id,
    title,
    description: getText(props.Description),
    category: getText(props.Category),
    price: getText(props.Price),
    image: getText(props.Image) || '/images/placeholder.png',
    gradient: getText(props.Gradient) || 'from-primary/30 to-primary-dark/30',
  }
}

// Convert a Block to a Notion block object and append as children
export async function appendBlocksToPage(pageId: string, blocks: Block[]) {
  const notionBlocks: any[] = blocks.map((block) => {
    switch (block.type) {
      case 'text':
      case 'markdown': {
        const c = block.content;
        if (c.startsWith('# ')) {
          return { type: 'heading_1', heading_1: { rich_text: [{ type: 'text', text: { content: c.replace(/^# /, '') } }] } };
        }
        if (c.startsWith('## ')) {
          return { type: 'heading_2', heading_2: { rich_text: [{ type: 'text', text: { content: c.replace(/^## /, '') } }] } };
        }
        if (c.startsWith('### ')) {
          return { type: 'heading_3', heading_3: { rich_text: [{ type: 'text', text: { content: c.replace(/^### /, '') } }] } };
        }
        if (c.startsWith('- ')) {
          return { type: 'bulleted_list_item', bulleted_list_item: { rich_text: [{ type: 'text', text: { content: c.replace(/^- /, '') } }] } };
        }
        return { type: 'paragraph', paragraph: { rich_text: [{ type: 'text', text: { content: c } }] } };
      }
      case 'image':
        return { type: 'image', image: { type: 'external', external: { url: block.content } } };
      case 'video':
        return { type: 'video', video: { type: 'external', external: { url: block.content } } };
      case 'code':
        return { type: 'code', code: { language: block.language || 'plain text', rich_text: [{ type: 'text', text: { content: block.content } }] } };
      case 'bookmark':
        try {
          const data = JSON.parse(block.content);
          return { type: 'bookmark', bookmark: { url: data.url, caption: data.caption ? [{ type: 'text', text: { content: data.caption } }] : [] } };
        } catch {
          return { type: 'paragraph', paragraph: { rich_text: [{ type: 'text', text: { content: block.content } }] } };
        }
      default:
        return { type: 'paragraph', paragraph: { rich_text: [{ type: 'text', text: { content: block.content } }] } };
    }
  });

  // Append in batches of 100 (Notion API limit)
  for (let i = 0; i < notionBlocks.length; i += 100) {
    const batch = notionBlocks.slice(i, i + 100);
    await notion.blocks.children.append({
      block_id: pageId,
      children: batch,
    });
  }
}
