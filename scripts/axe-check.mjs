import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import puppeteer from 'puppeteer-core'
import * as chromeLauncher from 'chrome-launcher'

const require = createRequire(import.meta.url)
const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8')

const urls = process.argv.slice(2)
if (!urls.length) {
  urls.push('http://localhost:5173/', 'http://localhost:5173/accessibility')
}

const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless', '--no-sandbox', '--disable-gpu'] })
const browser = await puppeteer.connect({ browserURL: `http://127.0.0.1:${chrome.port}` })

try {
  for (const url of urls) {
    const page = await browser.newPage()
    const mobile = process.env.AXE_MOBILE === '1'
    await page.setViewport(mobile ? { width: 375, height: 812, isMobile: true, hasTouch: true } : { width: 1280, height: 900 })
    await page.goto(url, { waitUntil: 'networkidle0', timeout: 60000 })
    await page.waitForSelector('.preloader', { hidden: true, timeout: 12000 }).catch(() => {})
    await page.evaluate(axeSource)
    const result = await page.evaluate(async () => {
      return await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] } })
    })
    console.log(`\n${url}`)
    console.log(`violations: ${result.violations.length}`)
    for (const violation of result.violations) {
      console.log(`- ${violation.id} (${violation.impact}): ${violation.help}`)
      for (const node of violation.nodes.slice(0, 6)) {
        console.log(`    ${node.target.join(' ')}`)
        console.log(`    ${node.failureSummary?.replace(/\n/g, ' | ')}`)
      }
    }
    await page.close()
  }
} finally {
  await browser.close()
  await chrome.kill()
}
