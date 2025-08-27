import { Fetcher, FetchUtils, FetchOptions } from '@tableau/taco-toolkit/handlers'

// Define DataRow type locally to avoid import issues
interface DataRow {
  [key: string]: any
}
import { buildHeaders, getDataSourceName } from './api'

interface DataResponse {
  rows: DataRow[]
}


export default class ReportFetcher extends Fetcher {
  async *fetch({ handlerInput, secrets }: FetchOptions) {
    const { userEmail, reportName, baseUrl } = (handlerInput.data ?? {}) as { userEmail?: string, reportName?: string, baseUrl?: string }
    if (!userEmail || !baseUrl) {
      throw new Error('Missing required parameters: userEmail and baseUrl')
    }
    // No authentication headers for no-auth connector
    const headers = buildHeaders()
    const dataSourceName = await getDataSourceName(baseUrl, userEmail, reportName, headers)

    const dataUrl = `${baseUrl}/reports/getData?dataSourceName=${dataSourceName}`
    console.log(`🔍 API CALL: Fetching data from ${dataUrl}`)
    console.log(`🔍 DATA SOURCE NAME: "${dataSourceName}"`)
    console.log(`🔍 HEADERS: ${JSON.stringify(headers)}`)

    // Use FetchUtils.fetchJson for proper API calls in web-worker environment
    const dataResponse = await FetchUtils.fetchJson(dataUrl, { headers }) as DataResponse | DataRow
    const rows = Array.isArray(dataResponse) ? dataResponse : dataResponse?.rows || []
    if (!Array.isArray(rows)) {
      throw new Error('Backend did not return an array of rows')
    }
    yield rows
  }
}