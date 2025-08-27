# RR Tableau Connector - WDC 3.0

A comprehensive Tableau Web Data Connector (WDC) 3.0 built with the TACO toolkit for connecting to Riskfinder data sources.

## 📋 Table of Contents

- [Overview](#overview)
- [Quick Start](#quick-start)
- [Configuration](#configuration)
- [Authentication & CORS](#authentication--cors)
- [Development](#development)
- [Troubleshooting](#troubleshooting)
- [File Structure](#file-structure)

## 🎯 Overview

This connector connects Tableau to Riskfinder data sources using WDC 3.0 standards. It features:
- **No authentication required** - Direct API access
- **CORS bypass** using Tableau's built-in `connector.get()` method
- **Custom build system** with source maps
- **Multiple data endpoints** support

## 🚀 Quick Start

### Installation
```bash
cd connector/
npm install
```

### Development
```bash
# Start EPS development server
npm run start

# Custom build with source maps
npm run custom-build

# Package connector
npm run custom-pack
```

### Usage
1. Install the generated `.taco` file in Tableau Desktop
2. Select "Riskfinder Tableau Connector V2" from connector list
3. Configure connection parameters (userEmail, reportName, baseUrl)
4. Connect to your data

## ⚙️ Configuration

### Core Settings (`connector.json`)
```json
{
  "name": "rr-tableau-connector",
  "displayName": "Tableau Connector",
  "version": "1.0.0",
  "tableau-version": { "min": "2023.3" },
  "vendor": {
    "name": "Rahul Ram",
    "support-link": "https://rahul.ram.com",
    "email": "support@rahul.ram.com"
  },
  "permission": {
    "api": {
      "https://rahul.ram.com*": ["GET", "POST"],
      "http://localhost:*": ["GET", "POST"]
    }
  },
  "auth": {
    "type": "none",
    "required": false
  },
  "window": {
    "height": 600,
    "width": 400,
    "resizable": true
  }
}
```

### XML Configuration Files

#### `manifest.xml`
```xml
<?xml version='1.0' encoding='utf-8' ?>
<connector-plugin class='rr-tableau-connector' superclass='eps'
                  plugin-version='1.0.0' name='Tableau Connector'
                  version='18.1' min-version-tableau='2023.3'>
    <vendor-information>
        <company name='Rahul Ram'/>
        <support-link url='https://rahul.ram.com'/>
    </vendor-information>
    <connection-fields file='connection-fields.xml'/>
    <connection-metadata file='connection-metadata.xml'/>
</connector-plugin>
```

#### `connection-fields.xml`
```xml
<?xml version="1.0" encoding="UTF-8"?>
<connection-fields>
    <field default-value="rr-tableau-connector" editable="false"
           value-type="string" category="endpoint" label="@string/server_prompt/" name="server"/>
    <field default-value="none" editable="false" value-type="string"
           category="authentication" label="Authentication" name="authentication"/>
    <field default-value="12082020" editable="false" value-type="string"
           category="general" label="eps-alpha-version" name="eps-alpha-version"/>
    <field default-value="" editable="false" value-type="string"
           category="general" label="connectionData" name="connectionData"/>
    <field default-value="true" editable="false" value-type="string"
           category="general" label="is-eps-taco" name="is-eps-taco"/>
    <field default-value="" editable="false" value-type="string"
           category="general" label="eps-connection-id" name="eps-connection-id"/>
</connection-fields>
```

## 🔐 Authentication & CORS

### No Authentication Required
The connector is configured for **no authentication**:
- `"auth": { "type": "none", "required": false }` in connector.json
- `default-value="none"` for authentication field in XML
- No secrets or credentials requested in code

### CORS Bypass Implementation
Uses Tableau's official CORS bypass method:

```typescript
// Instead of complex fetch with CORS headers:
const response = await fetch(url, { 
  headers,
  mode: 'cors',
  credentials: 'omit',
  cache: 'no-cache'
})

// Use Tableau's built-in CORS bypass:
const response = await connector.get(url, { bypassCorsPolicy: true })
```

**Reference**: [Tableau WDC Development Considerations](https://help.tableau.com/current/api/webdataconnector/en-us/docs/wdc_dev_considerations.html)

### CORS Bypass Pattern
```typescript
let response: any
if (connector) {
    // Use Tableau's built-in CORS bypass
    response = await connector.get(url, { bypassCorsPolicy: true })
} else {
    // Fallback to regular fetch
    response = await fetch(url, { headers })
}
```

## 🛠️ Development

### Available Scripts

#### Standard TACO Scripts
- `npm run build` - Standard TACO build using Parcel
- `npm run clean` - Clean build artifacts
- `npm run start` - Start EPS development server

#### Custom Scripts (Enhanced)
- `npm run custom-build` - Build with esbuild + source maps
- `npm run custom-pack` - Create enhanced TACO package
- `npm run custom-clean` - Clean custom build artifacts
- `npm run custom-ci` - Complete custom pipeline

### Development Workflow
1. **Local Development**:
   ```bash
   cd connector/
   npm run start    # Starts EPS on localhost:9092
   ```

2. **Testing with Custom Build**:
   ```bash
   npm run custom-build
   npm run custom-pack
   ```

3. **Deploy to Tableau**:
   - Use the generated `.taco` file
   - Import via Tableau Desktop or Server
   - Configure connection parameters

### API Endpoints
The connector calls these endpoints on your backend:
- `GET /reports/getlatestReportForUser?userEmail={email}`
- `GET /reports/getDataSourceName?userEmail={email}&reportName={name}`
- `GET /reports/getSchema?dataSourceName={name}`
- `GET /reports/getData?dataSourceName={name}`

## 🔧 Troubleshooting

### Common Issues

#### 1. Login Popup Appears
**Cause**: Authentication conflicts in XML files or code
**Solution**: 
- Verify `"auth": { "type": "none" }` in connector.json
- Check XML files don't contain "salesforce" references
- Clear Tableau cache and restart

#### 2. Connector Not Showing in Tableau
**Cause**: Missing XML files or incorrect class name
**Solution**:
- Ensure all XML files are included in TACO package
- Verify `is-eps-taco="true"` in connection-fields.xml
- Check manifest.xml class name matches connector.json

#### 3. CORS Errors
**Cause**: Cross-origin restrictions
**Solution**:
- Use `connector.get(url, { bypassCorsPolicy: true })` instead of fetch
- Verify API permissions in connector.json
- Check backend CORS configuration

#### 4. "Missing Password" Error
**Cause**: Tableau cached old authentication requirements
**Solution**:
- Rename connector class (e.g., `rf-tableau-connector` → `rr-tableau-connector-v2`)
- Clear Tableau cache completely
- Reinstall connector

### Debug Steps

#### 1. Complete Cache Clear
```bash
# Close Tableau Desktop completely
# Delete ALL Tableau cache folders:
rmdir /s "%LOCALAPPDATA%\Tableau\Caching" 
rmdir /s "%TEMP%\TableauTemp"
rmdir /s "%APPDATA%\Tableau"
# Restart Tableau Desktop
```

#### 2. Verify TACO Contents
```bash
unzip -l rr-tableau-connector-v2-1.0.0.taco | grep xml
# Should show all 3 XML files

unzip -o rr-tableau-connector-v2-1.0.0.taco manifest.xml
cat manifest.xml
# Should NOT contain "salesforce" anywhere
```

#### 3. Test with EPS First
```bash
cd connector
npm run start
# Should work without any popups
curl http://localhost:9092/tables
```

### Console Debug Logs
Look for these debug messages:
```
🔍 API CALL: Getting data source name from https://...
🔍 HEADERS: {"Content-Type":"application/json","Accept":"application/json"}
🔍 DATA SOURCE NAME: "your-data-source"
```

## 📁 File Structure

```
rr-tableau-connector/
├── connector/                   # Source code
│   ├── app/                    # Frontend UI
│   │   ├── index.ts           # Main connector logic
│   │   ├── index.html         # UI template
│   │   ├── index.css          # Styles
│   │   └── dev.config.json    # Development config
│   ├── handlers/               # Data fetching logic
│   │   ├── api.ts             # API utilities
│   │   ├── ReportFetcher.ts   # Data fetching
│   │   ├── ReportParser.ts    # Schema parsing
│   │   └── index.ts           # Handler exports
│   ├── scripts/                # Custom build scripts
│   │   ├── build.js           # esbuild configuration
│   │   └── package.js         # TACO packaging
│   ├── connector.json          # Configuration
│   ├── package.json           # Dependencies
│   └── tsconfig.json          # TypeScript config
├── dist/                       # Built artifacts
├── connection-fields.xml       # Connection field definitions
├── connection-metadata.xml     # Table metadata
├── manifest.xml               # Connector manifest
├── *.taco                     # Packaged connector files
└── README.md                  # This file
```

## 🎯 Key Features

### ✅ Working Configuration
- **No authentication popups** - Clean, direct API access
- **CORS bypass** - Uses Tableau's official method
- **Source maps** - Full debugging support
- **Custom build system** - Enhanced development workflow
- **Multiple endpoints** - Schema, data, and configuration APIs

### ✅ Production Ready
- **Clean code** - Follows Tableau WDC 3.0 best practices
- **Official methods** - Uses documented Tableau APIs
- **Error handling** - Comprehensive error management
- **Debug logging** - Detailed console output for troubleshooting

## 📚 Additional Resources

- [Tableau WDC 3.0 Documentation](https://help.tableau.com/current/api/webdataconnector/en-us/docs/wdc_dev_considerations.html)
- [TACO Toolkit Reference](https://help.tableau.com/current/api/webdataconnector/en-us/docs/wdc_taco_toolkit_reference.html)
- [WDC Development Guide](https://help.tableau.com/current/api/webdataconnector/en-us/docs/wdc_dev_guide.html)

---

**Version**: 1.0.0
**Last Updated**: 2025-08-22
**Status**: Production Ready ✅
