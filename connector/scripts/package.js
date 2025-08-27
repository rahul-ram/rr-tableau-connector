const archiver = require('archiver')
const fs = require('fs')
const path = require('path')

console.log('📦 Starting custom TACO packaging...')

// Read connector.json to get name and version for filename
let connectorConfig
try {
  connectorConfig = JSON.parse(fs.readFileSync('../connector.json', 'utf8'))
} catch (e) {
  console.error('❌ Could not read connector.json:', e.message)
  process.exit(1)
}

// Create filename following TACO convention: {name}-{version}.taco
const outputFileName = `../${connectorConfig.name}-${connectorConfig.version}.taco`
const output = fs.createWriteStream(outputFileName)
const archive = archiver('zip', { 
  zlib: { level: 9 } // Maximum compression
})

// Event handlers
output.on('close', () => {
  const sizeInMB = (archive.pointer() / 1024 / 1024).toFixed(2)
  console.log(`✅ Custom TACO package created successfully!`)
  console.log(`📊 Total size: ${archive.pointer()} bytes (${sizeInMB} MB)`)
  console.log(`📁 File: ${outputFileName}`)
})

output.on('end', () => {
  console.log('📤 Data has been drained')
})

archive.on('warning', (err) => {
  if (err.code === 'ENOENT') {
    console.warn(`⚠️  Warning: ${err.message}`)
  } else {
    throw err
  }
})

archive.on('error', (err) => {
  console.error('❌ Archive error:', err)
  throw err
})

// Progress tracking
archive.on('progress', (progress) => {
  console.log(`📈 Progress: ${progress.entries.processed}/${progress.entries.total} files`)
})

// Pipe archive data to the file
archive.pipe(output)

console.log('📁 Adding directories and files to TACO package...')

// Standard TACO structure - connector/ folder
console.log('📂 Creating connector/ folder structure...')
archive.file('../connector.json', { name: 'connector/connector.json' })
archive.file('../package.json', { name: 'connector/package.json' })
console.log('  📄 Added connector/connector.json')
console.log('  📄 Added connector/package.json')

// Standard TACO structure - dist/ folder with built files
console.log('📂 Creating dist/ folder structure...')
archive.directory('../dist/app/', 'dist/app/', {
  filter: (name) => {
    console.log(`  📄 Adding dist/app/${path.basename(name)}`)
    return true
  }
})

archive.directory('../dist/handlers/', 'dist/handlers/', {
  filter: (name) => {
    console.log(`  🔧 Adding dist/handlers/${path.basename(name)}`)
    return true
  }
})

// Add META-INF folder (required for standard TACO)
console.log('📂 Creating META-INF/ folder structure...')
const manifestContent = `Manifest-Version: 1.0
Created-By: custom-esbuild
Build-Time: ${new Date().toISOString()}
Connector-Version: ${connectorConfig.version}

`
archive.append(manifestContent, { name: 'META-INF/MANIFEST.MF' })
console.log('  📄 Added META-INF/MANIFEST.MF')

// Add Tableau XML configuration files at root level
console.log('📂 Adding Tableau XML configuration files...')
const xmlFiles = [
  { src: '../../connection-fields.xml', name: 'connection-fields.xml' },
  { src: '../../connection-metadata.xml', name: 'connection-metadata.xml' },
  { src: '../../manifest.xml', name: 'manifest.xml' }
]

xmlFiles.forEach(({ src, name }) => {
  if (fs.existsSync(src)) {
    archive.file(src, { name })
    console.log(`  📄 Added ${name}`)
  } else {
    console.warn(`  ⚠️  Missing XML file: ${src}`)
  }
})

// Add optional documentation at root level
console.log('📂 Adding optional documentation files...')
const optionalFiles = [
  { src: '../../README.md', name: 'README.md' },
  { src: '../../../LICENSE', name: 'LICENSE' },
  { src: '../../../CHANGELOG.md', name: 'CHANGELOG.md' }
]

optionalFiles.forEach(({ src, name }) => {
  if (fs.existsSync(src)) {
    archive.file(src, { name })
    console.log(`  📖 Added ${name}`)
  }
})

// Add build metadata (optional enhancement)
console.log('📂 Adding build metadata...')
const buildMetadata = {
  buildTime: new Date().toISOString(),
  buildTool: 'custom-esbuild',
  sourceMaps: true,
  version: connectorConfig.version,
  connector: connectorConfig.name,
  tacoStructure: 'standard'
}

archive.append(JSON.stringify(buildMetadata, null, 2), { name: 'build-info.json' })
console.log('  📊 Added build-info.json')

// Finalize the archive
console.log('🔄 Finalizing TACO package...')
archive.finalize()

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n⏹️  Packaging interrupted by user')
  archive.abort()
  process.exit(1)
})

process.on('uncaughtException', (err) => {
  console.error('💥 Uncaught exception during packaging:', err)
  process.exit(1)
})
