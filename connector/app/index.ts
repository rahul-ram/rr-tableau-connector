import Connector from '@tableau/taco-toolkit'

const connector = new Connector(async (initProps: any) => {
  const { connectionData, secrets } = initProps
  const data = (() => {
    try {
      return JSON.parse(connectionData || '{}')
    } catch (e) {
      return {}
    }
  })() as { userEmail?: string, reportName?: string, baseUrl?: string }
  let userEmail = data.userEmail || ''
  let reportName = data.reportName || ''
  let baseUrl = data.baseUrl || 'http://localhost:8000'

  if (!userEmail || !reportName) {
    try {
      const cfg = await (await fetch('dev.config.json')).json()
      userEmail = cfg.userEmail || userEmail
      reportName = cfg.reportName || reportName
      baseUrl = cfg.baseUrl || baseUrl
    } catch { }
  }

  connector.handlerInputs = [
    {
      fetcher: 'ReportFetcher',
      parser: 'ReportParser',
      data: {
        userEmail,
        reportName,
        baseUrl,
      }
    }
  ]

  connector.secrets = secrets || {}

  connector.submit()
})

