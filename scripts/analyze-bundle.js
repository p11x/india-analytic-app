#!/usr/bin/env node

import { execSync } from 'child_process'
import { readFileSync, existsSync } from 'fs'
import { join } from 'path'

const DIST_DIR = join(process.cwd(), 'dist')
const REPORT_PATH = join(DIST_DIR, 'bundle-analysis.html')

// Bundle size targets (in bytes, gzipped)
const TARGETS = {
  main: 180 * 1024,        // 180KB
  vendor: 150 * 1024,      // 150KB
  charts: 350 * 1024,      // 350KB (ECharts + D3)
  analytics: 100 * 1024,   // 100KB (math libs)
  ui: 80 * 1024            // 80KB (framer-motion, gsap)
}

function formatBytes(bytes) {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`
}

function extractSizes(html) {
  // Extract file size info from the visualizer HTML report
  // The report contains a "parsed" section with modules and their sizes
  const sizes = {}
  
  // Find the parsed section data embedded in the HTML
  const parsedMatch = html.match(/"parsed":\s*\[([\s\S]*?)\]/)
  if (parsedMatch) {
    try {
      const parsedStr = '[' + parsedMatch[1] + ']'
      const modules = JSON.parse(parsedStr)
      modules.forEach(m => {
        if (m.label && m.statSize) {
          sizes[m.label] = m.statSize
        }
      })
    } catch (e) {
      // Fallback: regex-based extraction
      const sizeMatches = html.matchAll(/label":"([^"]+)".*?"statSize":(\d+)/g)
      for (const match of sizeMatches) {
        sizes[match[1]] = parseInt(match[2], 10)
      }
    }
  }
  
  return sizes
}

function groupByCategory(sizes) {
  const groups = {
    main: [],
    vendor: [],
    charts: [],
    analytics: [],
    ui: [],
    other: []
  }
  
  for (const [file, size] of Object.entries(sizes)) {
    const lower = file.toLowerCase()
    if (lower.includes('main') && lower.includes('.js')) {
      groups.main.push({ file, size })
    } else if (lower.includes('vendor') && lower.includes('.js')) {
      groups.vendor.push({ file, size })
    } else if (lower.includes('chart') || lower.includes('echart') || lower.includes('d3')) {
      groups.charts.push({ file, size })
    } else if (lower.includes('analytic') || lower.includes('math')) {
      groups.analytics.push({ file, size })
    } else if (lower.includes('ui') || lower.includes('framer') || lower.includes('gsap')) {
      groups.ui.push({ file, size })
    } else {
      groups.other.push({ file, size })
    }
  }
  
  return groups
}

function analyze() {
  console.log('\n📦 Bundle Analysis Report\n')
  console.log('=' .repeat(60))
  
  // Check if report exists
  if (!existsSync(REPORT_PATH)) {
    console.error('❌ Bundle analysis report not found at:', REPORT_PATH)
    console.log('\nRun the following command to generate the report:')
    console.log('  npm run build:analyze')
    process.exit(1)
  }
  
  const html = readFileSync(REPORT_PATH, 'utf-8')
  const sizes = extractSizes(html)
  const groups = groupByCategory(sizes)
  
  let totalSize = 0
  const categoryTotals = {}
  
  console.log('\n📊 Bundle Summary by Category:\n')
  
  for (const [category, files] of Object.entries(groups)) {
    if (files.length === 0) continue
    
    const categorySize = files.reduce((sum, f) => sum + f.size, 0)
    categoryTotals[category] = categorySize
    totalSize += categorySize
    
    const target = TARGETS[category] || Infinity
    const percentage = ((categorySize / totalSize) * 100).toFixed(1)
    const status = target !== Infinity && categorySize <= target ? '✅' : '⚠️'
    
    console.log(`  ${status} ${category.padEnd(12)} ${formatBytes(categorySize).padStart(10)} (${percentage}%)`)
    
    if (target !== Infinity) {
      const remaining = target - categorySize
      console.log(`     Target: ${formatBytes(target)} | ${remaining >= 0 ? 'Remaining: ' + formatBytes(remaining) : 'EXCEEDED by ' + formatBytes(Math.abs(remaining))}`)
    }
    
    // Show top 3 files in category
    files.sort((a, b) => b.size - a.size)
    files.slice(0, 3).forEach(f => {
      console.log(`     - ${f.file}: ${formatBytes(f.size)}`)
    })
    if (files.length > 3) {
      console.log(`     ... and ${files.length - 3} more files`)
    }
    console.log()
  }
  
  console.log('=' .repeat(60))
  console.log(`\n  Total Bundle Size: ${formatBytes(totalSize)}\n`)
  
  // Check for violations
  const violations = []
  for (const [category, size] of Object.entries(categoryTotals)) {
    if (TARGETS[category] && size > TARGETS[category]) {
      violations.push({ category, size, target: TARGETS[category] })
    }
  }
  
  if (violations.length > 0) {
    console.log('⚠️  Size Violations Detected:\n')
    for (const v of violations) {
      const diff = formatBytes(v.size - v.target)
      console.log(`  - ${v.category}: exceeded by ${diff}`)
    }
    console.log()
  } else {
    console.log('✅ All bundle size targets met!\n')
  }
  
  console.log('💡 Recommendations:')
  console.log('  - Use dynamic imports for route-level code splitting')
  console.log('  - Consider lazy-loading heavy charting libraries')
  console.log('  - Audit and remove unused dependencies')
  console.log('  - Enable gzip/brotli compression on the server')
  console.log('  - Use tree-shaking friendly imports\n')
  
  // Log the report path
  console.log(`📄 Full report available at: ${REPORT_PATH}\n`)
}

try {
  analyze()
} catch (error) {
  console.error('Error during analysis:', error)
  process.exit(1)
}