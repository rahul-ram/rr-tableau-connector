import { AsyncParser, DataContainer, DataType, ParseOptions } from '@tableau/taco-toolkit/handlers'

// Define DataRow type locally to avoid import issues
interface DataRow {
  [key: string]: any
}
import { buildHeaders, getDataSourceName } from './api'

interface Column {
  name: string
  type: string
}

interface SchemaResponse {
  columns: Column[]
}


export default class ReportParser extends AsyncParser<DataRow[]> {
  async getSchema(handlerInput: any, secrets?: Record<string, unknown>) {
    const { userEmail, reportName, baseUrl } = (handlerInput.data ?? {}) as {
      userEmail?: string,
      reportName?: string,
      baseUrl?: string
    }
    if (!userEmail || !baseUrl) {
      throw new Error('Missing required parameters: userEmail and baseUrl')
    }
    const headers = buildHeaders(secrets)
    const dataSourceName = await getDataSourceName(baseUrl, userEmail, reportName, headers)
    const schemaUrl = `${baseUrl}/reports/getSchema?dataSourceName=${encodeURIComponent(dataSourceName)}`
    const response = await fetch(schemaUrl, { headers })
    if (!response.ok) {
      throw new Error(`Failed to fetch schema: ${response.statusText}`)
    }
    const schemaResponse = await response.json() as SchemaResponse

    if (!schemaResponse || !Array.isArray(schemaResponse.columns)) {
      throw new Error('Backend did not return a valid schema with columns')
    }

    const typeMap: Record<string, DataType> = {
      'string': DataType.String,
      'str': DataType.String,
      'int': DataType.Int,
      'integer': DataType.Int,
      'float': DataType.Float,
      'double': DataType.Float,
      'number': DataType.Float,
      'boolean': DataType.Bool,
      'bool': DataType.Bool,
      'date': DataType.Date,
      'datetime': DataType.Datetime,
      'timestamp': DataType.Datetime,
    }

    const columns = schemaResponse.columns.map((column) => ({
      id: column.name,
      dataType: (typeMap[column.type?.toLowerCase()] || DataType.String) as DataType,
    }))

    return {
      id: 'report_table',
      columns
    }
  }


  async parse(fetcherResult: DataRow[], { dataContainer }: ParseOptions): Promise<DataContainer> {
    const containerBuilder = AsyncParser.createContainerBuilder(dataContainer)
    const { tableBuilder } = containerBuilder.getTable('report_table')

    if (fetcherResult && fetcherResult.length > 0) {
      tableBuilder.addRows(fetcherResult)
    }
    return containerBuilder.getDataContainer()
  }
}
