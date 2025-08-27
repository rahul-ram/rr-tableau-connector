import Connector from '@tableau/taco-toolkit'

const connector = new Connector(async (initProps: any) => {
  // For no-auth connector: ONLY access connectionData, ignore everything else
  const connectionData = initProps?.connectionData || ''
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
      // Use fetch for local file access, not connector.get
      const response = await fetch('dev.config.json')
      if (response.ok) {
        const cfg = await response.json()
        userEmail = cfg.userEmail || userEmail
        reportName = cfg.reportName || reportName
        baseUrl = cfg.baseUrl || baseUrl
      }
    } catch { }
  }

  connector.handlerInputs = [
    {
      fetcher: 'ReportFetcher',
      parser: 'ReportParser',
      data: {
        userEmail,
        reportName,
        baseUrl
        // Remove connector reference to avoid circular reference
      }
    }
  ]

  // No secrets needed for no-auth connector
  // connector.secrets = secrets || {}

  connector.submit()
})

