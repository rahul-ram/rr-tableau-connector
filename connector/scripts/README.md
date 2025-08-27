# Custom Build and Package Scripts

This folder contains custom build and packaging scripts for the RR Tableau Connector that provide enhanced functionality beyond the standard TACO toolkit.

## Scripts

### `build.js`
Custom build script using esbuild that provides:
- **Source maps** for both JavaScript and CSS files
- TypeScript compilation with proper module resolution
- Asset copying and optimization
- Separate builds for handlers (web-worker context) and app (browser context)
- Enhanced error reporting and progress tracking

### `package.js`
Custom packaging script that creates TACO files with:
- All standard WDC 3.0 structure (app/, handlers/, connector.json)
- **Source maps included** for debugging
- Optional documentation files (README, LICENSE, CHANGELOG)
- Build metadata and configuration files
- Enhanced compression and progress tracking
- Custom assets and connection metadata

## Usage

### Development Workflow

```bash
# Install dependencies (run from connector/ directory)
npm install

# Custom build with source maps
npm run custom-build

# Custom package creation
npm run custom-pack

# Clean custom build artifacts
npm run custom-clean

# Complete custom CI pipeline
npm run custom-ci
```

### Standard TACO Workflow (Still Available)

```bash
# Standard TACO build
npm run build

# Standard TACO clean
npm run clean

# Standard TACO start (dev server)
npm run start
```

## Key Differences from Standard TACO

| Feature | Standard TACO | Custom Scripts |
|---------|---------------|----------------|
| Source Maps | ❌ Disabled | ✅ Enabled for JS & CSS |
| Build Tool | Parcel | esbuild |
| Package Content | Basic structure | Enhanced with metadata |
| Progress Tracking | Limited | Detailed logging |
| Asset Handling | Basic | Advanced with optional files |
| Debugging | Limited | Full source map support |

## Output

### Custom Build
- Creates `../dist/app/` with compiled app + source maps
- Creates `../dist/handlers/` with compiled handlers + source maps
- Copies all static assets and configuration files

### Custom Package
- Creates `../rr-tableau-connector-custom.taco`
- Includes all build artifacts with source maps
- Adds build metadata and optional documentation
- Ready for Tableau deployment

## Source Maps

The custom build generates source maps for:
- **JavaScript**: TypeScript → JavaScript mappings
- **CSS**: Original styles with proper source locations
- **Debugging**: Full stack traces point to original source files

This enables better debugging in Tableau's development environment and browser dev tools.

## Compatibility

These custom scripts:
- ✅ Work alongside existing TACO workflow
- ✅ Maintain WDC 3.0 compatibility  
- ✅ Support all existing connector features
- ✅ Generate valid `.taco` files for deployment
