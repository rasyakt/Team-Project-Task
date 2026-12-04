/**
 * DatabaseService.gs
 * Operasi batch read/write Google Sheets dengan CacheService & LockService.
 */

const DB = {
  _mem: {},
  _ss: null,
  _sheets: {},

  getSpreadsheet: function() {
    if (!this._ss) {
      this._ss = getAppSpreadsheet();
    }
    return this._ss;
  },

  getCacheKey: function(sheetName) {
    return 'HCS_SHEET_' + sheetName;
  },

  invalidateCache: function(sheetName) {
    if (sheetName) {
      delete this._mem[sheetName];
    } else {
      this._mem = {};
    }
    try {
      const cache = CacheService.getScriptCache();
      if (sheetName) {
        cache.remove(this.getCacheKey(sheetName));
      } else {
        const keys = Object.keys(SHEET_SCHEMAS).map(function(name) {
          return 'HCS_SHEET_' + name;
        });
        cache.removeAll(keys);
      }
    } catch (e) {
      // Abaikan error cache
    }
  },

  ensureSheet: function(ss, sheetName) {
    if (this._sheets[sheetName]) return this._sheets[sheetName];
    let sheet = ss.getSheetByName(sheetName);
    const headers = SHEET_SCHEMAS[sheetName];
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.setFrozenRows(1);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    } else if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.setFrozenRows(1);
    }
    this._sheets[sheetName] = sheet;
    return sheet;
  },

  ensureAllSheets: function() {
    const ss = getAppSpreadsheet();
    Object.keys(SHEET_SCHEMAS).forEach(function(sheetName) {
      DB.ensureSheet(ss, sheetName);
    });
    // Hapus sheet default 'Sheet1' jika kosong dan tidak termasuk schema
    const defaultSheet = ss.getSheetByName('Sheet1');
    if (defaultSheet && ss.getSheets().length > 1 && defaultSheet.getLastRow() <= 1) {
      try {
        ss.deleteSheet(defaultSheet);
      } catch (e) {}
    }
    return ss;
  },

  readAll: function(sheetName, skipCache) {
    const headers = SHEET_SCHEMAS[sheetName];
    if (!headers) throw new Error('Schema tidak ditemukan untuk sheet: ' + sheetName);

    if (!skipCache && this._mem[sheetName]) {
      return this._mem[sheetName];
    }

    const cache = CacheService.getScriptCache();
    const cacheKey = this.getCacheKey(sheetName);

    if (!skipCache) {
      const cached = cache.get(cacheKey);
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          this._mem[sheetName] = parsed;
          return parsed;
        } catch (e) {}
      }
    }

    const ss = this.getSpreadsheet();
    const sheet = this.ensureSheet(ss, sheetName);
    const lastRow = sheet.getLastRow();
    if (lastRow <= 1) {
      this._mem[sheetName] = [];
      return [];
    }

    const values = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
    const rows = values.map(function(row) {
      const obj = {};
      headers.forEach(function(h, idx) {
        let val = row[idx];
        if (val instanceof Date) {
          val = Utilities.formatDate(val, APP_CONFIG.TIMEZONE, 'yyyy-MM-dd');
        }
        obj[h] = val !== undefined && val !== null ? String(val) : '';
      });
      return obj;
    }).filter(function(obj) {
      return obj[headers[0]] !== '';
    });

    this._mem[sheetName] = rows;
    try {
      const serialized = JSON.stringify(rows);
      if (serialized.length < 95000) {
        cache.put(cacheKey, serialized, APP_CONFIG.CACHE_TTL_SECONDS);
      }
    } catch (e) {}

    return rows;
  },

  findById: function(sheetName, idValue) {
    const idField = SHEET_SCHEMAS[sheetName][0];
    const rows = this.readAll(sheetName);
    for (let i = 0; i < rows.length; i++) {
      if (rows[i][idField] === idValue) return rows[i];
    }
    return null;
  },

  insert: function(sheetName, record) {
    const lock = LockService.getScriptLock();
    lock.waitLock(15000);
    try {
      const headers = SHEET_SCHEMAS[sheetName];
      const idField = headers[0];
      const now = nowIsoJakarta();

      const item = Object.assign({}, record);
      if (!item[idField]) {
        item[idField] = Utilities.getUuid();
      }
      if (!item.created_at) item.created_at = now;
      if (!item.updated_at) item.updated_at = now;

      const rowValues = headers.map(function(h) {
        return item[h] !== undefined && item[h] !== null ? item[h] : '';
      });

      const ss = getAppSpreadsheet();
      const sheet = this.ensureSheet(ss, sheetName);
      sheet.appendRow(rowValues);
      this.invalidateCache(sheetName);
      return item;
    } finally {
      lock.releaseLock();
    }
  },

  insertBatch: function(sheetName, records) {
    if (!records || records.length === 0) return [];
    const lock = LockService.getScriptLock();
    lock.waitLock(15000);
    try {
      const headers = SHEET_SCHEMAS[sheetName];
      const idField = headers[0];
      const now = nowIsoJakarta();

      const items = records.map(function(record) {
        const item = Object.assign({}, record);
        if (!item[idField]) item[idField] = Utilities.getUuid();
        if (!item.created_at) item.created_at = now;
        if (!item.updated_at) item.updated_at = now;
        return item;
      });

      const matrix = items.map(function(item) {
        return headers.map(function(h) {
          return item[h] !== undefined && item[h] !== null ? item[h] : '';
        });
      });

      const ss = getAppSpreadsheet();
      const sheet = this.ensureSheet(ss, sheetName);
      const startRow = sheet.getLastRow() + 1;
      sheet.getRange(startRow, 1, matrix.length, headers.length).setValues(matrix);
      this.invalidateCache(sheetName);
      return items;
    } finally {
      lock.releaseLock();
    }
  },

  updateById: function(sheetName, idValue, updates) {
    const lock = LockService.getScriptLock();
    lock.waitLock(15000);
    try {
      const headers = SHEET_SCHEMAS[sheetName];
      const idField = headers[0];
      const ss = getAppSpreadsheet();
      const sheet = this.ensureSheet(ss, sheetName);
      const lastRow = sheet.getLastRow();
      if (lastRow <= 1) return null;

      const range = sheet.getRange(2, 1, lastRow - 1, headers.length);
      const values = range.getValues();

      for (let r = 0; r < values.length; r++) {
        if (String(values[r][0]) === String(idValue)) {
          const updatedObj = {};
          headers.forEach(function(h, idx) {
            let currentVal = values[r][idx];
            if (currentVal instanceof Date) {
              currentVal = Utilities.formatDate(currentVal, APP_CONFIG.TIMEZONE, 'yyyy-MM-dd');
            }
            updatedObj[h] = currentVal !== undefined && currentVal !== null ? String(currentVal) : '';
          });

          Object.keys(updates).forEach(function(key) {
            if (headers.indexOf(key) !== -1 && key !== idField && key !== 'created_at') {
              updatedObj[key] = updates[key] !== undefined && updates[key] !== null ? updates[key] : '';
            }
          });
          updatedObj.updated_at = nowIsoJakarta();

          const newRow = headers.map(function(h) {
            return updatedObj[h];
          });
          sheet.getRange(r + 2, 1, 1, headers.length).setValues([newRow]);
          this.invalidateCache(sheetName);
          return updatedObj;
        }
      }
      return null;
    } finally {
      lock.releaseLock();
    }
  },

  deleteById: function(sheetName, idValue) {
    const lock = LockService.getScriptLock();
    lock.waitLock(15000);
    try {
      const ss = getAppSpreadsheet();
      const sheet = this.ensureSheet(ss, sheetName);
      const lastRow = sheet.getLastRow();
      if (lastRow <= 1) return false;

      const idCol = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
      for (let r = idCol.length - 1; r >= 0; r--) {
        if (String(idCol[r][0]) === String(idValue)) {
          sheet.deleteRow(r + 2);
          this.invalidateCache(sheetName);
          return true;
        }
      }
      return false;
    } finally {
      lock.releaseLock();
    }
  },

  clearSheetData: function(sheetName) {
    const lock = LockService.getScriptLock();
    lock.waitLock(15000);
    try {
      const ss = getAppSpreadsheet();
      const sheet = this.ensureSheet(ss, sheetName);
      const lastRow = sheet.getLastRow();
      if (lastRow > 1) {
        sheet.deleteRows(2, lastRow - 1);
      }
      this.invalidateCache(sheetName);
      return true;
    } finally {
      lock.releaseLock();
    }
  }
};
