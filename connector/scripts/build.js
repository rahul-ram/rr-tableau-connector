const esbuild = require('esbuild')
const fs = require('fs')
const path = require('path')

console.log('🔨 Starting custom build process...')

// Ensure output directories exist
const createDir = (dir) => {
  try {
    fs.mkdirSync(dir, { recursive: true })
    console.log(`📁 Created directory: ${dir}`)
  } catch (e) {
    // Directory already exists
  }
}

createDir('../dist/handlers')
createDir('../dist/app')

// Build handlers with source maps
console.log('🛠️  Building handlers...')
esbuild.build({
  entryPoints: ['../handlers/ReportFetcher.ts', '../handlers/ReportParser.ts', '../handlers/api.ts'],
  bundle: true,
  platform: 'neutral',
  target: 'es2020',
  outdir: '../dist/handlers',
  format: 'cjs',
  sourcemap: true, // Enable source maps
  sourceRoot: '../handlers',
  external: [
    '@tableau/taco-toolkit', 
    '@tableau/taco-toolkit/handlers', 
    '@tableau/taco-toolkit/types',
    'google-protobuf'
  ],
  define: {
    'process.env.NODE_ENV': '"production"'
  },
  loader: {
    '.ts': 'ts'
  },
  tsconfig: '../tsconfig.json'
}).then(() => {
  console.log('✅ Handlers built successfully with source maps')
}).catch((err) => {
  console.error('❌ Handlers build failed:', err)
  process.exit(1)
})

// Build app with source maps for both JS and CSS
console.log('🛠️  Building app...')
esbuild.build({
  entryPoints: ['../app/index.ts'],
  bundle: true,
  platform: 'browser',
  target: 'chrome70',
  outdir: '../dist/app',
  format: 'iife',
  sourcemap: true, // Enable source maps
  sourceRoot: '../app',
  loader: { 
    '.ts': 'ts',
    '.css': 'css',
    '.html': 'copy'
  },
  entryNames: '[name]',
  tsconfig: '../tsconfig.json',
  define: {
    'process.env.NODE_ENV': '"production"'
  }
}).then(() => {
  console.log('✅ App built successfully with source maps')
}).catch((err) => {
  console.error('❌ App build failed:', err)
  process.exit(1)
})

// Build CSS separately with source maps
console.log('🎨 Building CSS...')
esbuild.build({
  entryPoints: ['../app/index.css'],
  bundle: true,
  outdir: '../dist/app',
  sourcemap: true, // Enable CSS source maps
  sourceRoot: '../app',
  loader: {
    '.css': 'css'
  },
  entryNames: '[name]'
}).then(() => {
  console.log('✅ CSS built successfully with source maps')
}).catch((err) => {
  console.error('❌ CSS build failed:', err)
  process.exit(1)
})

// Copy static assets
console.log('📋 Copying static assets...')
const copyFile = (src, dest) => {
  try {
    fs.copyFileSync(src, dest)
    console.log(`📄 Copied: ${src} → ${dest}`)
  } catch (e) {
    console.warn(`⚠️  Could not copy ${src}: ${e.message}`)
  }
}

// Copy required static files
copyFile('../app/index.html', '../dist/app/index.html')
copyFile('../connector.json', '../dist/app/connector.json')
copyFile('../connector.json', '../dist/handlers/connector.json')

// Copy dev config if exists
try {
  copyFile('../app/dev.config.json', '../dist/app/dev.config.json')
} catch (e) {
  // Dev config is optional
}

console.log('🎉 Custom build completed successfully!')
console.log('📊 Build artifacts with source maps created in ../dist/')
