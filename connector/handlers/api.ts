import { FetchUtils } from '@tableau/taco-toolkit/handlers'

// Basic auth header implementation to avoid import issues
function getBasicAuthHeader(username: string, password: string): Record<string, string> {
    const credentials = btoa(`${username}:${password}`)
    return { 'Authorization': `Basic ${credentials}` }
}

interface DataSourceNameReponse {
    dataSourceName: string
}

interface LatestReportResponse {
    reportName: string
}

export function buildHeaders(secrets?: Record<string, unknown>, forceNoAuth: boolean = true): Record<string, string> | undefined {
    // For no-auth connector, return no authorization headers
    if (forceNoAuth || !secrets) {
        return {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        }
    }

    // Future authentication support (when forceNoAuth = false)
    const userName = secrets.userName as string | undefined
    const password = secrets.password as string | undefined
    const token = secrets.token as string | undefined
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    }

    if (userName && password) {
        Object.assign(headers, getBasicAuthHeader(userName, password))
    }
    if (token) {
        headers['Authorization'] = `Bearer ${token}`
    }
    return headers
}

export async function getDataSourceName(
    baseUrl: string,
    userEmail: string,
    reportName: string | undefined,
    headers: Record<string, string> | undefined = buildHeaders()
): Promise<string> {
    let effectiveReportName = reportName
    if (!effectiveReportName) {
        const latestUrl = `${baseUrl}/reports/getlatestReportForUser?userEmail=${encodeURIComponent(userEmail)}`
        console.log(`Getting latest report for user ${userEmail} from ${latestUrl}`)

        // Use FetchUtils.fetchJson for proper API calls in web-worker environment
        const latestResponse = await FetchUtils.fetchJson(latestUrl, { headers }) as LatestReportResponse
        effectiveReportName = latestResponse?.reportName
    }
    const dsUrl = `${baseUrl}/reports/getDataSourceName?userEmail=${encodeURIComponent(userEmail)}&reportName=${encodeURIComponent(effectiveReportName || '')}`
    console.log(`🔍 API CALL: Getting data source name from ${dsUrl}`)
    console.log(`🔍 HEADERS: ${JSON.stringify(headers)}`)

    // Use FetchUtils.fetchJson for proper API calls in web-worker environment
    const dsData = await FetchUtils.fetchJson(dsUrl, { headers }) as DataSourceNameReponse
    if (!dsData?.dataSourceName) {
        throw new Error(`Failed to get data source name for user ${userEmail} and report ${effectiveReportName}`)
    }
    return dsData.dataSourceName
}