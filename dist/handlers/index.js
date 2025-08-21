// modules are defined as an array
// [ module function, map of requires ]
//
// map of requires is short require name -> numeric require
//
// anything defined in a previous bundle is accessed via the
// orig method which is the require for previous bundles

(function (modules, entry, mainEntry, parcelRequireName, globalName) {
  /* eslint-disable no-undef */
  var globalObject =
    typeof globalThis !== 'undefined'
      ? globalThis
      : typeof self !== 'undefined'
      ? self
      : typeof window !== 'undefined'
      ? window
      : typeof global !== 'undefined'
      ? global
      : {};
  /* eslint-enable no-undef */

  // Save the require from previous bundle to this closure if any
  var previousRequire =
    typeof globalObject[parcelRequireName] === 'function' &&
    globalObject[parcelRequireName];

  var cache = previousRequire.cache || {};
  // Do not use `require` to prevent Webpack from trying to bundle this call
  var nodeRequire =
    typeof module !== 'undefined' &&
    typeof module.require === 'function' &&
    module.require.bind(module);

  function newRequire(name, jumped) {
    if (!cache[name]) {
      if (!modules[name]) {
        // if we cannot find the module within our internal map or
        // cache jump to the current global require ie. the last bundle
        // that was added to the page.
        var currentRequire =
          typeof globalObject[parcelRequireName] === 'function' &&
          globalObject[parcelRequireName];
        if (!jumped && currentRequire) {
          return currentRequire(name, true);
        }

        // If there are other bundles on this page the require from the
        // previous one is saved to 'previousRequire'. Repeat this as
        // many times as there are bundles until the module is found or
        // we exhaust the require chain.
        if (previousRequire) {
          return previousRequire(name, true);
        }

        // Try the node require function if it exists.
        if (nodeRequire && typeof name === 'string') {
          return nodeRequire(name);
        }

        var err = new Error("Cannot find module '" + name + "'");
        err.code = 'MODULE_NOT_FOUND';
        throw err;
      }

      localRequire.resolve = resolve;
      localRequire.cache = {};

      var module = (cache[name] = new newRequire.Module(name));

      modules[name][0].call(
        module.exports,
        localRequire,
        module,
        module.exports,
        this
      );
    }

    return cache[name].exports;

    function localRequire(x) {
      var res = localRequire.resolve(x);
      return res === false ? {} : newRequire(res);
    }

    function resolve(x) {
      var id = modules[name][1][x];
      return id != null ? id : x;
    }
  }

  function Module(moduleName) {
    this.id = moduleName;
    this.bundle = newRequire;
    this.exports = {};
  }

  newRequire.isParcelRequire = true;
  newRequire.Module = Module;
  newRequire.modules = modules;
  newRequire.cache = cache;
  newRequire.parent = previousRequire;
  newRequire.register = function (id, exports) {
    modules[id] = [
      function (require, module) {
        module.exports = exports;
      },
      {},
    ];
  };

  Object.defineProperty(newRequire, 'root', {
    get: function () {
      return globalObject[parcelRequireName];
    },
  });

  globalObject[parcelRequireName] = newRequire;

  for (var i = 0; i < entry.length; i++) {
    newRequire(entry[i]);
  }

  if (mainEntry) {
    // Expose entry point to Node, AMD or browser globals
    // Based on https://github.com/ForbesLindesay/umd/blob/master/template.js
    var mainExports = newRequire(mainEntry);

    // CommonJS
    if (typeof exports === 'object' && typeof module !== 'undefined') {
      module.exports = mainExports;

      // RequireJS
    } else if (typeof define === 'function' && define.amd) {
      define(function () {
        return mainExports;
      });

      // <script>
    } else if (globalName) {
      this[globalName] = mainExports;
    }
  }
})({"eVv1l":[function(require,module,exports) {
var parcelHelpers = require("@parcel/transformer-js/src/esmodule-helpers.js");
var _reportFetcher = require("./ReportFetcher");
var _reportFetcherDefault = parcelHelpers.interopDefault(_reportFetcher);
var _reportParser = require("./ReportParser");
var _reportParserDefault = parcelHelpers.interopDefault(_reportParser);
module.exports = {
    ReportFetcher: (0, _reportFetcherDefault.default),
    ReportParser: (0, _reportParserDefault.default)
};
globalRefs["Index"] = Index;

},{"./ReportFetcher":"g8oqm","./ReportParser":"1Z4Bp","@parcel/transformer-js/src/esmodule-helpers.js":"e4jvP"}],"g8oqm":[function(require,module,exports) {
// Define DataRow type locally to avoid import issues
var parcelHelpers = require("@parcel/transformer-js/src/esmodule-helpers.js");
parcelHelpers.defineInteropFlag(exports);
var _api = require("./api");
class ReportFetcher extends Fetcher {
    async *fetch({ handlerInput, secrets }) {
        const { userEmail, reportName, baseUrl } = handlerInput.data ?? {};
        if (!userEmail || !baseUrl) throw new Error("Missing required parameters: userEmail and baseUrl");
        const headers = (0, _api.buildHeaders)(secrets);
        const dataSourceName = await (0, _api.getDataSourceName)(baseUrl, userEmail, reportName, headers);
        const dataUrl = `${baseUrl}/reports/getData?dataSourceName=${encodeURIComponent(dataSourceName)}`;
        console.log(`Fetching data from ${dataUrl}`);
        const response = await fetch(dataUrl, {
            headers
        });
        if (!response.ok) throw new Error(`Failed to fetch data: ${response.statusText}`);
        const dataResponse = await response.json();
        const rows = Array.isArray(dataResponse) ? dataResponse : dataResponse?.rows || [];
        if (!Array.isArray(rows)) throw new Error("Backend did not return an array of rows");
        yield rows;
    }
}
exports.default = ReportFetcher;
globalRefs["ReportFetcher"] = ReportFetcher;

},{"./api":"9hZUY","@parcel/transformer-js/src/esmodule-helpers.js":"e4jvP"}],"9hZUY":[function(require,module,exports) {
// Basic auth header implementation to avoid import issues
var parcelHelpers = require("@parcel/transformer-js/src/esmodule-helpers.js");
parcelHelpers.defineInteropFlag(exports);
parcelHelpers.export(exports, "buildHeaders", ()=>buildHeaders);
parcelHelpers.export(exports, "getDataSourceName", ()=>getDataSourceName);
function getBasicAuthHeader(username, password) {
    const credentials = btoa(`${username}:${password}`);
    return {
        "Authorization": `Basic ${credentials}`
    };
}
function buildHeaders(secrets) {
    if (!secrets) return undefined;
    const userName = secrets.userName;
    const password = secrets.password;
    const token = secrets.token;
    const headers = {};
    if (userName && password) Object.assign(headers, getBasicAuthHeader(userName, password));
    if (token) headers["Authorization"] = `Bearer ${token}`;
    return Object.keys(headers).length > 0 ? headers : undefined;
}
async function getDataSourceName(baseUrl, userEmail, reportName, headers = buildHeaders()) {
    let effectiveReportName = reportName;
    if (!effectiveReportName) {
        const latestUrl = `${baseUrl}/reports/getlatestReportForUser?userEmail=${encodeURIComponent(userEmail)}`;
        console.log(`Getting latest report for user ${userEmail} from ${latestUrl}`);
        const response = await fetch(latestUrl, {
            headers
        });
        if (!response.ok) throw new Error(`Failed to get latest report for user ${userEmail}: ${response.statusText}`);
        const latestResponse = await response.json();
        effectiveReportName = latestResponse?.reportName;
    }
    const dsUrl = `${baseUrl}/reports/getDataSourceName?userEmail=${encodeURIComponent(userEmail)}&reportName=${encodeURIComponent(effectiveReportName)}`;
    const dsResponse = await fetch(dsUrl, {
        headers
    });
    if (!dsResponse.ok) throw new Error(`Failed to get data source name for user ${userEmail} and report ${effectiveReportName}: ${dsResponse.statusText}`);
    const dsData = await dsResponse.json();
    if (!dsData?.dataSourceName) throw new Error(`Failed to get data source name for user ${userEmail} and report ${effectiveReportName}`);
    return dsData.dataSourceName;
}
globalRefs["Api"] = Api;

},{"@parcel/transformer-js/src/esmodule-helpers.js":"e4jvP"}],"e4jvP":[function(require,module,exports) {
exports.interopDefault = function(a) {
    return a && a.__esModule ? a : {
        default: a
    };
};
exports.defineInteropFlag = function(a) {
    Object.defineProperty(a, "__esModule", {
        value: true
    });
};
exports.exportAll = function(source, dest) {
    Object.keys(source).forEach(function(key) {
        if (key === "default" || key === "__esModule" || dest.hasOwnProperty(key)) return;
        Object.defineProperty(dest, key, {
            enumerable: true,
            get: function() {
                return source[key];
            }
        });
    });
    return dest;
};
exports.export = function(dest, destName, get) {
    Object.defineProperty(dest, destName, {
        enumerable: true,
        get: get
    });
};

},{}],"1Z4Bp":[function(require,module,exports) {
// Define DataRow type locally to avoid import issues
var parcelHelpers = require("@parcel/transformer-js/src/esmodule-helpers.js");
parcelHelpers.defineInteropFlag(exports);
var _api = require("./api");
class ReportParser extends AsyncParser {
    async getSchema(handlerInput, secrets) {
        const { userEmail, reportName, baseUrl } = handlerInput.data ?? {};
        if (!userEmail || !baseUrl) throw new Error("Missing required parameters: userEmail and baseUrl");
        const headers = (0, _api.buildHeaders)(secrets);
        const dataSourceName = await (0, _api.getDataSourceName)(baseUrl, userEmail, reportName, headers);
        const schemaUrl = `${baseUrl}/reports/getSchema?dataSourceName=${encodeURIComponent(dataSourceName)}`;
        const response = await fetch(schemaUrl, {
            headers
        });
        if (!response.ok) throw new Error(`Failed to fetch schema: ${response.statusText}`);
        const schemaResponse = await response.json();
        if (!schemaResponse || !Array.isArray(schemaResponse.columns)) throw new Error("Backend did not return a valid schema with columns");
        const typeMap = {
            "string": DataType.String,
            "str": DataType.String,
            "int": DataType.Int,
            "integer": DataType.Int,
            "float": DataType.Float,
            "double": DataType.Float,
            "number": DataType.Float,
            "boolean": DataType.Bool,
            "bool": DataType.Bool,
            "date": DataType.Date,
            "datetime": DataType.Datetime,
            "timestamp": DataType.Datetime
        };
        const columns = schemaResponse.columns.map((column)=>({
                id: column.name,
                dataType: typeMap[column.type?.toLowerCase()] || DataType.String
            }));
        return {
            id: "report_table",
            columns
        };
    }
    async parse(fetcherResult, { dataContainer }) {
        const containerBuilder = AsyncParser.createContainerBuilder(dataContainer);
        const { tableBuilder } = containerBuilder.getTable("report_table");
        if (fetcherResult && fetcherResult.length > 0) tableBuilder.addRows(fetcherResult);
        return containerBuilder.getDataContainer();
    }
}
exports.default = ReportParser;
globalRefs["ReportParser"] = ReportParser;

},{"./api":"9hZUY","@parcel/transformer-js/src/esmodule-helpers.js":"e4jvP"}]},["eVv1l"], "eVv1l", "parcelRequire7f0c")

