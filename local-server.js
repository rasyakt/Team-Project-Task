/**
 * local-server.js
 * Server lokal Node.js untuk menjalankan & menguji LEN HCS Project Hub secara lokal
 * sebelum membuat deployment versi baru di Google Apps Script.
 *
 * Cara menjalankan: node local-server.js
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const DB_FILE = path.join(ROOT, 'local-db.json');

// ==================== GAS POLYFILLS (IN-MEMORY + JSON FILE) ====================

function loadStore() {
  if (fs.existsSync(DB_FILE)) {
    try {
      return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    } catch (e) {}
  }
  return { properties: {}, sheets: {} };
}

function saveStore(store) {
  fs.writeFileSync(DB_FILE, JSON.stringify(store, null, 2), 'utf8');
}

const store = loadStore();
const memoryCache = new Map();

function makeRange(sheetName, row, col, numRows, numCols) {
  return {
    getValues: function() {
      const rows = store.sheets[sheetName] || [];
      const out = [];
      for (let r = 0; r < numRows; r++) {
        const src = rows[row - 1 + r] || [];
        const line = [];
        for (let c = 0; c < numCols; c++) {
          const v = src[col - 1 + c];
          line.push(v !== undefined ? v : '');
        }
        out.push(line);
      }
      return out;
    },
    setValues: function(matrix) {
      if (!store.sheets[sheetName]) store.sheets[sheetName] = [];
      for (let r = 0; r < matrix.length; r++) {
        const targetIdx = row - 1 + r;
        if (!store.sheets[sheetName][targetIdx]) store.sheets[sheetName][targetIdx] = [];
        for (let c = 0; c < matrix[r].length; c++) {
          store.sheets[sheetName][targetIdx][col - 1 + c] = matrix[r][c];
        }
      }
      saveStore(store);
    },
    setFontWeight: function() { return this; }
  };
}

function makeSheet(sheetName) {
  if (!store.sheets[sheetName]) store.sheets[sheetName] = [];
  return {
    getName: function() { return sheetName; },
    getLastRow: function() { return (store.sheets[sheetName] || []).length; },
    setFrozenRows: function() {},
    getRange: function(r, c, nr, nc) { return makeRange(sheetName, r, c, nr || 1, nc || 1); },
    appendRow: function(rowValues) {
      if (!store.sheets[sheetName]) store.sheets[sheetName] = [];
      store.sheets[sheetName].push(rowValues.slice());
      saveStore(store);
    },
    deleteRow: function(rowNum) {
      if (store.sheets[sheetName]) {
        store.sheets[sheetName].splice(rowNum - 1, 1);
        saveStore(store);
      }
    },
    deleteRows: function(rowNum, howMany) {
      if (store.sheets[sheetName]) {
        store.sheets[sheetName].splice(rowNum - 1, howMany);
        saveStore(store);
      }
    }
  };
}

const mockSpreadsheet = {
  getId: function() { return 'LOCAL-SPREADSHEET-DEV'; },
  getName: function() { return 'LEN HCS Project Hub - Local Dev DB'; },
  getUrl: function() { return 'http://localhost:' + PORT + '/local-db'; },
  getSheetByName: function(name) {
    return store.sheets[name] ? makeSheet(name) : null;
  },
  insertSheet: function(name) {
    store.sheets[name] = [];
    saveStore(store);
    return makeSheet(name);
  },
  getSheets: function() {
    return Object.keys(store.sheets).map(makeSheet);
  },
  deleteSheet: function(sheetObj) {
    delete store.sheets[sheetObj.getName()];
    saveStore(store);
  }
};

const sandbox = {
  console: console,
  Date: Date,
  Math: Math,
  JSON: JSON,
  Object: Object,
  Array: Array,
  String: String,
  Number: Number,
  Boolean: Boolean,
  Error: Error,
  RegExp: RegExp,
  PropertiesService: {
    getScriptProperties: function() {
      return {
        getProperty: function(k) { return store.properties[k] !== undefined ? store.properties[k] : null; },
        setProperty: function(k, v) { store.properties[k] = String(v); saveStore(store); }
      };
    }
  },
  CacheService: {
    getScriptCache: function() {
      return {
        get: function(k) {
          const entry = memoryCache.get(k);
          if (!entry) return null;
          if (entry.exp && Date.now() > entry.exp) { memoryCache.delete(k); return null; }
          return entry.val;
        },
        put: function(k, v, ttlSec) {
          memoryCache.set(k, { val: String(v), exp: ttlSec ? Date.now() + ttlSec * 1000 : 0 });
        },
        remove: function(k) { memoryCache.delete(k); },
        removeAll: function(keys) { (keys || []).forEach(function(k) { memoryCache.delete(k); }); }
      };
    }
  },
  LockService: {
    getScriptLock: function() {
      return { waitLock: function() {}, releaseLock: function() {} };
    }
  },
  SpreadsheetApp: {
    getActiveSpreadsheet: function() { return mockSpreadsheet; },
    openById: function() { return mockSpreadsheet; },
    create: function() { return mockSpreadsheet; }
  },
  Session: {
    getActiveUser: function() { return { getEmail: function() { return ''; } }; },
    getEffectiveUser: function() { return { getEmail: function() { return 'admin.hcs@len.co.id'; } }; }
  },
  Utilities: {
    getUuid: function() { return crypto.randomUUID(); },
    formatDate: function(date, tz, fmt) {
      const d = new Date(date.getTime() + 7 * 3600 * 1000); // Asia/Jakarta UTC+7
      const yyyy = d.getUTCFullYear();
      const MM = String(d.getUTCMonth() + 1).padStart(2, '0');
      const dd = String(d.getUTCDate()).padStart(2, '0');
      const HH = String(d.getUTCHours()).padStart(2, '0');
      const mm = String(d.getUTCMinutes()).padStart(2, '0');
      const ss = String(d.getUTCSeconds()).padStart(2, '0');
      if (fmt === 'yyyy-MM-dd') return `${yyyy}-${MM}-${dd}`;
      return `${yyyy}-${MM}-${dd}T${HH}:${mm}:${ss}+07:00`;
    }
  }
};

vm.createContext(sandbox);

const gsOrder = [
  'Config.gs',
  'DatabaseService.gs',
  'ValidationService.gs',
  'AuditService.gs',
  'PermissionService.gs',
  'NotificationService.gs',
  'UserService.gs',
  'ProjectService.gs',
  'TaskService.gs',
  'WorklogService.gs',
  'IssueService.gs',
  'ChatService.gs',
  'ReportService.gs',
  'SeedService.gs',
  'AuthService.gs',
  'Code.gs'
];

gsOrder.forEach(function(file) {
  const code = fs.readFileSync(path.join(ROOT, file), 'utf8');
  vm.runInContext(code, sandbox, { filename: file });
});

// ==================== HTML RENDERING + RPC SHIM ====================

const gasClientShim = `
<script>
  (function() {
    function makeRunner(onOk, onErr) {
      return new Proxy({}, {
        get: function(_, prop) {
          if (prop === 'withSuccessHandler') {
            return function(fn) { return makeRunner(fn, onErr); };
          }
          if (prop === 'withFailureHandler') {
            return function(fn) { return makeRunner(onOk, fn); };
          }
          return function() {
            const args = Array.prototype.slice.call(arguments);
            fetch('/_gas_rpc', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ fn: prop, args: args })
            })
              .then(function(r) { return r.json(); })
              .then(function(payload) {
                if (payload.error) {
                  if (onErr) onErr(new Error(payload.error));
                } else {
                  if (onOk) onOk(payload.result);
                }
              })
              .catch(function(err) {
                if (onErr) onErr(err);
              });
          };
        }
      });
    }
    window.google = {
      script: {
        get run() {
          return makeRunner(null, null);
        }
      }
    };
  })();
</script>
`;

function renderIndexHtml() {
  let html = fs.readFileSync(path.join(ROOT, 'Index.html'), 'utf8');
  html = html.replace(/<\?!=\s*include\(['"]([^'"]+)['"]\);\s*\?>/g, function(_, name) {
    const file = name.endsWith('.html') ? name : name + '.html';
    return fs.readFileSync(path.join(ROOT, file), 'utf8');
  });
  return html.replace('</head>', gasClientShim + '\n</head>');
}

// ==================== HTTP SERVER ====================

const server = http.createServer(function(req, res) {
  if (req.method === 'GET' && (req.url === '/' || req.url.startsWith('/?'))) {
    try {
      const html = renderIndexHtml();
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html);
    } catch (e) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Render error: ' + e.message);
    }
    return;
  }

  if (req.method === 'GET' && req.url === '/local-db') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(store, null, 2));
    return;
  }

  if (req.method === 'POST' && req.url === '/_gas_rpc') {
    let body = '';
    req.on('data', function(chunk) { body += chunk; });
    req.on('end', function() {
      try {
        const reqData = JSON.parse(body || '{}');
        const fnName = reqData.fn;
        const args = Array.isArray(reqData.args) ? reqData.args : [];
        if (typeof sandbox[fnName] !== 'function') {
          res.writeHead(404, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Function not found: ' + fnName }));
          return;
        }
        const result = sandbox[fnName].apply(sandbox, args);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ result: result }));
      } catch (err) {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: err && err.message ? err.message : String(err) }));
      }
    });
    return;
  }

  res.writeHead(404);
  res.end('Not found');
});

server.listen(PORT, function() {
  console.log('LEN HCS Project Hub (Local Dev Server) berjalan di: http://localhost:' + PORT);
  console.log('Database lokal tersimpan di: ' + DB_FILE);
});
