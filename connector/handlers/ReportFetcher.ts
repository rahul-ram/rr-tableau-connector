import { Fetcher, FetchOptions } from '@tableau/taco-toolkit/handlers'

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
    const headers = buildHeaders(secrets)
    const dataSourceName = await getDataSourceName(baseUrl, userEmail, reportName, headers)

    const dataUrl = `${baseUrl}/reports/getData?dataSourceName=${encodeURIComponent(dataSourceName)}`
    console.log(`Fetching data from ${dataUrl}`)
    const response = await fetch(dataUrl, { headers })
    if (!response.ok) {
      throw new Error(`Failed to fetch data: ${response.statusText}`)
    }
    const dataResponse = await response.json() as DataResponse | DataRow
    const rows = Array.isArray(dataResponse) ? dataResponse : dataResponse?.rows || []
    if (!Array.isArray(rows)) {
      throw new Error('Backend did not return an array of rows')
    }
    yield rows
  }
}