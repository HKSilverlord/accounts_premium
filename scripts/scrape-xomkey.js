/*
  Enhanced scraper for xomkey.com
  - Crawls within domain, up to PAGE_LIMIT pages
  - Detects product pages via JSON-LD Product or OG tags
  - Extracts: name, price, image, category (best-effort), tags, description
  - Downloads images to public/images/xomkey
  - Writes src/data/products.json

  For personal/testing use. Verify rights before publishing copied content.
*/

const axios = require('axios').default
const cheerio = require('cheerio')
const fs = require('fs')
const path = require('path')
const { URL } = require('url')

const START_URL = 'https://xomkey.com/'
const DOMAIN = 'xomkey.com'
const PAGE_LIMIT = Number(process.env.PAGE_LIMIT || 200)
const OUT_DIR = path.join(__dirname, '..', 'public', 'images', 'xomkey')
const DATA_FILE = path.join(__dirname, '..', 'src', 'data', 'products.json')

const ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36'

function sleep(ms) { return new Promise(r => setTimeout(r, ms)) }

async function fetchHtml(url) {
  const res = await axios.get(url, { headers: { 'User-Agent': ua }, timeout: 20000 })
  return res.data
}

function absUrl(base, maybe) {
  try { return new URL(maybe, base).toString() } catch { return null }
}

function isSameDomain(u) {
  try { return new URL(u).hostname.endsWith(DOMAIN) } catch { return false }
}

function parseJsonLdProduct($) {
  const scripts = $('script[type="application/ld+json"]').toArray()
  for (const s of scripts) {
    try {
      const json = JSON.parse($(s).contents().text())
      const items = Array.isArray(json) ? json : [json]
      for (const item of items) {
        if (item['@type'] && (item['@type'] === 'Product' || (Array.isArray(item['@type']) && item['@type'].includes('Product')))) {
          const name = item.name || ''
          const image = Array.isArray(item.image) ? item.image[0] : item.image
          let price = ''
          if (item.offers) {
            const offers = Array.isArray(item.offers) ? item.offers[0] : item.offers
            price = offers && (offers.price || (offers.priceSpecification && offers.priceSpecification.price))
          }
          if (name && image) {
            return { name, price: price ? String(price) : '', image }
          }
        }
      }
    } catch { /* ignore */ }
  }
  return null
}

function extractPriceText($) {
  const candidates = []
  const mp = $('meta[property="product:price:amount"]').attr('content')
  if (mp) candidates.push(mp)
  $('span.price, p.price, .woocommerce-Price-amount').each((_, el) => {
    const t = $(el).text().trim()
    if (t) candidates.push(t)
  })
  const combined = candidates.join(' ')
  const m = combined.match(/([0-9][0-9\., ]{2,})/)
  if (m) return m[1]
  return ''
}

function normalizeVndToNumber(str) {
  if (!str) return null
  let s = String(str).replace(/[^0-9.,]/g, '')
  s = s.replace(/\./g, '').replace(/,/g, '')
  const n = parseInt(s, 10)
  return Number.isFinite(n) ? n : null
}

function isProbablyProductPage($) {
  if (parseJsonLdProduct($)) return true
  const ogImage = $('meta[property="og:image"]').attr('content')
  const h1 = $('h1').first().text().trim()
  const priceText = extractPriceText($)
  return Boolean(ogImage && h1 && priceText)
}

async function downloadImage(url, destDir) {
  const u = new URL(url)
  const base = path.basename(u.pathname) || 'image.jpg'
  const name = base.split('?')[0]
  const out = path.join(destDir, name)
  if (fs.existsSync(out)) return out
  const resp = await axios.get(url, { responseType: 'arraybuffer', headers: { 'User-Agent': ua }, timeout: 30000 })
  await fs.promises.mkdir(destDir, { recursive: true })
  await fs.promises.writeFile(out, resp.data)
  return out
}

async function run() {
  console.log('Scraping', START_URL)
  const queue = [START_URL]
  const seen = new Set()
  const products = []
  while (queue.length && seen.size < PAGE_LIMIT) {
    const u = queue.shift()
    if (!u || seen.has(u)) continue
    seen.add(u)
    try {
      const html = await fetchHtml(u)
      const $ = cheerio.load(html)

      if (isProbablyProductPage($)) {
        const ld = parseJsonLdProduct($) || {}
        const name = ld.name || $('h1').first().text().trim() || $('meta[property="og:title"]').attr('content') || $('title').text().trim()
        const priceText = ld.price || extractPriceText($) || ''
        const priceNumber = normalizeVndToNumber(priceText) || 0
        const image = absUrl(u, ld.image || $('meta[property="og:image"]').attr('content') || '')

        // Category via BreadcrumbList, breadcrumbs, or URL
        let category = 'Xom Ke'
        try {
          const ldNodes = $('script[type="application/ld+json"]').toArray()
          for (const node of ldNodes) {
            try {
              const json = JSON.parse($(node).contents().text())
              const arr = Array.isArray(json) ? json : [json]
              for (const item of arr) {
                if (item['@type'] === 'BreadcrumbList' && Array.isArray(item.itemListElement) && item.itemListElement.length >= 2) {
                  const names = item.itemListElement.map((e) => e.name || (e.item && e.item.name)).filter(Boolean)
                  if (names.length >= 2) { category = names[names.length - 2]; throw new Error('got-cat') }
                }
              }
            } catch {}
          }
        } catch {}
        if (!category) {
          const bc = $('nav.breadcrumb, .woocommerce-breadcrumb, .breadcrumb').first().text().trim()
          if (bc) {
            const parts = bc.split(/[›>/]/).map((t) => t.trim()).filter(Boolean)
            if (parts.length >= 2) category = parts[parts.length - 2]
          }
        }
        if (!category) {
          try {
            const parts = new URL(u).pathname.split('/').filter(Boolean)
            if (parts.length >= 2) category = decodeURIComponent(parts[parts.length - 2])
          } catch {}
        }

        // Description
        let description = $('meta[name="description"]').attr('content') || ''
        const descSel = [
          '.woocommerce-product-details__short-description',
          '.product-short-description',
          '#tab-description',
          '.woocommerce-Tabs-panel--description',
          '.entry-content .product-description',
        ]
        for (const sel of descSel) {
          const t = $(sel).first().text().trim()
          if (t && t.length > 30) { description = t; break }
        }

        // Tags
        const tags = new Set()
        $('.product_meta .tagged_as a, a[rel="tag"]').each((_, el) => {
          const t = $(el).text().trim(); if (t) tags.add(t)
        })

        if (name && image) {
          products.push({
            id: 'xk-' + products.length.toString().padStart(4, '0'),
            name,
            description,
            price: priceNumber || 0,
            images: [image],
            category,
            tags: Array.from(tags),
            inStock: true,
            featured: false,
            clickCount: 0,
            sourceUrl: u,
          })
        }
      }

      $('a[href]').each((_, a) => {
        const href = $(a).attr('href')
        const absolute = absUrl(u, href)
        if (absolute && isSameDomain(absolute) && !seen.has(absolute) && queue.length + seen.size < PAGE_LIMIT) {
          queue.push(absolute)
        }
      })
    } catch (e) {
      // ignore failures
    }
    await sleep(150)
  }

  // Deduplicate by name+price
  const dedup = []
  const sig = new Set()
  for (const p of products) {
    const key = `${p.name}|${p.price}`
    if (!sig.has(key)) { sig.add(key); dedup.push(p) }
  }

  // Download images and rewrite to local paths when possible
  for (const p of dedup) {
    if (!p.images || !p.images.length) continue
    const img = p.images[0]
    try {
      const saved = await downloadImage(img, OUT_DIR)
      const rel = path.relative(path.join(__dirname, '..', 'public'), saved).split(path.sep).join('/')
      p.images = ['/' + rel]
    } catch {
      // keep remote
    }
  }

  // Read existing to preserve any manual items
  let existing = { products: [] }
  try {
    const raw = await fs.promises.readFile(DATA_FILE, 'utf8')
    existing = JSON.parse(raw)
  } catch { /* ignore */ }

  const merged = { products: dedup.length ? dedup : existing.products }
  await fs.promises.writeFile(DATA_FILE, JSON.stringify(merged, null, 2), 'utf8')
  console.log(`Saved ${merged.products.length} products to`, path.relative(process.cwd(), DATA_FILE))
}

run().catch(err => {
  console.error(err)
  process.exit(1)
})

