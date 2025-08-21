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

export function buildHeaders(secrets?: Record<string, unknown>): Record<string, string> | undefined {
    if (!secrets) return undefined
    const userName = secrets.userName as string | undefined
    const password = secrets.password as string | undefined
    const token = secrets.token as string | undefined
    const headers: Record<string, string> = {}
    if (userName && password) {
        Object.assign(headers, getBasicAuthHeader(userName, password))
    }
    if (token) {
        headers['Authorization'] = `Bearer ${token}`
    }
    return Object.keys(headers).length > 0 ? headers : undefined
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
        const response = await fetch(latestUrl, { headers })
        if (!response.ok) {
            throw new Error(`Failed to get latest report for user ${userEmail}: ${response.statusText}`)
        }
        const latestResponse = await response.json() as LatestReportResponse
        effectiveReportName = latestResponse?.reportName
    }
    const dsUrl = `${baseUrl}/reports/getDataSourceName?userEmail=${encodeURIComponent(userEmail)}&reportName=${encodeURIComponent(effectiveReportName)}`
    const dsResponse = await fetch(dsUrl, { headers })
    if (!dsResponse.ok) {
        throw new Error(`Failed to get data source name for user ${userEmail} and report ${effectiveReportName}: ${dsResponse.statusText}`)
    }
    const dsData = await dsResponse.json() as DataSourceNameReponse
    if (!dsData?.dataSourceName) {
        throw new Error(`Failed to get data source name for user ${userEmail} and report ${effectiveReportName}`)
    }
    return dsData.dataSourceName
}