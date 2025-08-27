# 🔒 SSL Certificate Fix for Tableau WDC 3.0

## 🚨 **Problem: "unable to get local issuer certificates"**

This error occurs when connecting to HTTPS endpoints that use:
- Self-signed certificates
- Corporate certificate authorities (CAs)
- Internal certificate chains
- Expired or invalid certificates

## ✅ **Solution: Disable SSL Certificate Validation**

### **1. Updated Code Changes**

All `connector.get()` calls now include SSL certificate handling:

```typescript
// Before (causing SSL errors)
response = await connector.get(url, { bypassCorsPolicy: true })

// After (SSL certificate fixed)
response = await connector.get(url, {
  bypassCorsPolicy: true,
  // Disable SSL certificate validation for corporate environments
  rejectUnauthorized: false
})
```

### **2. Files Updated**

- ✅ `connector/handlers/api.ts` - All API calls
- ✅ `connector/handlers/ReportFetcher.ts` - Data fetching
- ✅ `connector/handlers/ReportParser.ts` - Schema fetching

### **3. Why This Works**

- **`rejectUnauthorized: false`** tells the underlying Node.js HTTP client to ignore SSL certificate validation
- **Safe for corporate environments** where internal servers use self-signed certificates
- **Maintains CORS bypass** functionality
- **Fallback to regular fetch** still available for non-connector environments

## 🔧 **Alternative Solutions (if needed)**

### **Option 1: Environment Variables**
```bash
# Set Node.js to ignore SSL certificate errors
export NODE_TLS_REJECT_UNAUTHORIZED=0
```

### **Option 2: Corporate Certificate Installation**
```bash
# Install corporate CA certificates
# Contact your IT department for the correct certificates
```

### **Option 3: Proxy Configuration**
```bash
# Configure corporate proxy if needed
export HTTP_PROXY=http://proxy.company.com:8080
export HTTPS_PROXY=http://proxy.company.com:8080
```

## 🧪 **Testing the Fix**

1. **Rebuild the project:**
   ```bash
   npm run build
   cp -r dist ../dist
   ```

2. **Start EPS server:**
   ```bash
   npm run start
   ```

3. **Test with your backend:**
   - The connector should now connect to `https://localhost*` without SSL errors
   - Check EPS logs for successful API calls

## ⚠️ **Security Considerations**

- **`rejectUnauthorized: false`** disables SSL certificate validation
- **Only use in trusted corporate environments**
- **Not recommended for public internet connections**
- **Consider implementing certificate pinning for production**

## 📋 **Verification**

After applying the fix, you should see:
- ✅ No more "unable to get local issuer certificates" errors
- ✅ Successful API calls to your backend
- ✅ Data fetching working properly
- ✅ Schema parsing working properly

## 🔍 **Debugging**

If you still see SSL errors:

1. **Check the URL:** Ensure it's the correct HTTPS endpoint
2. **Check network:** Ensure you can reach the server from your machine
3. **Check corporate proxy:** Some corporate networks require proxy configuration
4. **Check firewall:** Ensure the port is not blocked

## 📞 **Support**

If SSL issues persist:
1. Contact your IT department for corporate certificate information
2. Check if your corporate network requires proxy configuration
3. Verify the backend server is accessible from your development machine
