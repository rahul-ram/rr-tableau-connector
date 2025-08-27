# 🏗️ WDC 3.0 Architectural Fixes

## 🚨 **Issues Identified and Fixed**

### **1. ❌ Incorrect: Using `connector.get()` for Local Files**
**Problem**: `connector.get()` cannot fetch local files like `dev.config.json`
**Solution**: Use `fetch()` for local file access

```typescript
// ❌ Wrong - connector.get() for local files
const cfg = (await connector.get('dev.config.json', { bypassCorsPolicy: true })).body

// ✅ Correct - fetch() for local files
const response = await fetch('dev.config.json')
if (response.ok) {
  const cfg = await response.json()
}
```

### **2. ❌ Incorrect: Passing `connector` Object to Handlers**
**Problem**: Circular reference - can't pass `connector` in handler inputs
**Solution**: Remove connector reference from handler inputs

```typescript
// ❌ Wrong - circular reference
connector.handlerInputs = [{
  fetcher: 'ReportFetcher',
  parser: 'ReportParser',
  data: {
    userEmail,
    reportName,
    baseUrl,
    connector: connector // ❌ Circular reference!
  }
}]

// ✅ Correct - no connector reference
connector.handlerInputs = [{
  fetcher: 'ReportFetcher',
  parser: 'ReportParser',
  data: {
    userEmail,
    reportName,
    baseUrl
    // No connector reference
  }
}]
```

### **3. ❌ Incorrect: Using `connector.get()` in Handlers**
**Problem**: Handlers run in web-worker environment, can't access `connector` object
**Solution**: Use `FetchUtils.fetchJson()` for API calls in handlers

```typescript
// ❌ Wrong - connector.get() in handlers
if (connector) {
  response = await connector.get(url, { bypassCorsPolicy: true })
} else {
  response = await fetch(url, { headers })
}

// ✅ Correct - FetchUtils.fetchJson() in handlers
const dataResponse = await FetchUtils.fetchJson(url, { headers })
```

### **4. ❌ Incorrect: Environment Assumptions**
**Problem**: Confused browser vs web-worker environments
**Solution**: Clear separation of environments

| Environment | Code Location | Available APIs |
|-------------|---------------|----------------|
| **Browser** | `app/` folder | `connector.get()`, `fetch()`, DOM APIs |
| **Web Worker** | `handlers/` folder | `FetchUtils.fetchJson()`, no DOM access |

## ✅ **Corrected Architecture**

### **App Environment (`app/index.ts`)**
```typescript
import Connector from '@tableau/taco-toolkit'

const connector = new Connector(async (initProps: any) => {
  // ✅ Browser environment - can use connector.get() for external APIs
  // ✅ Use fetch() for local files
  if (!userEmail || !reportName) {
    try {
      const response = await fetch('dev.config.json') // ✅ Local file
      if (response.ok) {
        const cfg = await response.json()
        userEmail = cfg.userEmail || userEmail
        reportName = cfg.reportName || reportName
        baseUrl = cfg.baseUrl || baseUrl
      }
    } catch { }
  }

  // ✅ No circular reference
  connector.handlerInputs = [{
    fetcher: 'ReportFetcher',
    parser: 'ReportParser',
    data: {
      userEmail,
      reportName,
      baseUrl
      // No connector reference
    }
  }]

  connector.submit()
})
```

### **Handler Environment (`handlers/`)**
```typescript
import { Fetcher, FetchUtils, FetchOptions } from '@tableau/taco-toolkit/handlers'

export default class ReportFetcher extends Fetcher {
  async *fetch({ handlerInput, secrets }: FetchOptions) {
    // ✅ Web worker environment - use FetchUtils.fetchJson()
    const { userEmail, reportName, baseUrl } = handlerInput.data
    
    const headers = buildHeaders()
    const dataSourceName = await getDataSourceName(baseUrl, userEmail, reportName, headers)
    
    // ✅ Use FetchUtils.fetchJson() for API calls
    const dataResponse = await FetchUtils.fetchJson(dataUrl, { headers })
    
    yield rows
  }
}
```

### **API Utilities (`handlers/api.ts`)**
```typescript
import { FetchUtils } from '@tableau/taco-toolkit/handlers'

export async function getDataSourceName(
    baseUrl: string,
    userEmail: string,
    reportName: string | undefined,
    headers: Record<string, string> | undefined = buildHeaders()
): Promise<string> {
    // ✅ Use FetchUtils.fetchJson() for all API calls
    const latestResponse = await FetchUtils.fetchJson(latestUrl, { headers })
    const dsData = await FetchUtils.fetchJson(dsUrl, { headers })
    
    return dsData.dataSourceName
}
```

## 🔧 **Key Changes Made**

### **Files Updated:**

1. **`app/index.ts`**:
   - ✅ Use `fetch()` for `dev.config.json`
   - ✅ Remove `connector` from handler inputs
   - ✅ Keep `connector.get()` for external APIs (if needed)

2. **`handlers/ReportFetcher.ts`**:
   - ✅ Import `FetchUtils`
   - ✅ Remove `connector` parameter
   - ✅ Use `FetchUtils.fetchJson()` for API calls

3. **`handlers/ReportParser.ts`**:
   - ✅ Import `FetchUtils`
   - ✅ Remove `connector` parameter
   - ✅ Use `FetchUtils.fetchJson()` for API calls

4. **`handlers/api.ts`**:
   - ✅ Import `FetchUtils`
   - ✅ Remove `connector` parameter from `getDataSourceName()`
   - ✅ Use `FetchUtils.fetchJson()` for all API calls

## 🎯 **Benefits of These Fixes**

### **✅ Proper Architecture**
- **No circular references** - clean object relationships
- **Correct environment usage** - browser vs web-worker separation
- **Proper API usage** - `FetchUtils.fetchJson()` in handlers

### **✅ Better Performance**
- **No unnecessary object passing** - reduced memory usage
- **Direct API calls** - no proxy overhead
- **Proper error handling** - FetchUtils provides better error context

### **✅ Maintainability**
- **Clear separation of concerns** - app vs handlers
- **Standard patterns** - follows WDC 3.0 best practices
- **Better debugging** - proper error messages and stack traces

## 🧪 **Testing the Fixes**

1. **Rebuild the project**:
   ```bash
   npm run build
   cp -r dist ../dist
   ```

2. **Start EPS server**:
   ```bash
   npm run start
   ```

3. **Verify no errors**:
   - No circular reference errors
   - No "connector is not defined" errors
   - Proper API calls to backend

## 📚 **WDC 3.0 Architecture Summary**

| Component | Environment | Purpose | Available APIs |
|-----------|-------------|---------|----------------|
| **App** | Browser | UI, initialization | `connector.get()`, `fetch()`, DOM |
| **Handlers** | Web Worker | Data processing | `FetchUtils.fetchJson()`, no DOM |
| **EPS** | Node.js | Development server | Full Node.js APIs |

This architecture ensures proper separation of concerns and follows Tableau WDC 3.0 best practices! 🚀
