import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

test('table CSV downloads use all filtered rows, including matches beyond the current page', async () => {
  const html = readFileSync(new URL('../html/analysis_by_table.html', import.meta.url), 'utf8');
  const script = html.match(/<script>\s*(let gridApi = null;[\s\S]*?)<\/script>/)?.[1];
  assert.ok(script, 'Table script not found');

  const records = Array.from({ length: 12 }, (_, index) => ({
    County_Name: index < 11 ? 'Campbell' : 'Fayette',
    Road_Name: `Road ${index}`
  }));
  const elements = new Map();
  let download;
  let onReady;
  const document = {
    getElementById(id) {
      if (!elements.has(id)) {
        elements.set(id, {
          addEventListener(event, callback) { this[event] = callback; }
        });
      }
      return elements.get(id);
    },
    addEventListener(event, callback) { if (event === 'DOMContentLoaded') onReady = callback; },
    createElement() { return { click() {} }; },
    body: { appendChild() {}, removeChild() {} }
  };
  class Table {
    constructor(element, options) {
      this.data = options.data;
      this.county = '';
    }
    getRows() { return []; }
    getData(range) {
      return range === 'active'
        ? this.data.filter(row => row.County_Name.includes(this.county))
        : this.data;
    }
  }
  const window = {};
  runInNewContext(script, {
    document,
    window,
    Tabulator: Table,
    loadData(callbacks) {
      callbacks.onDataReady(records);
      return Promise.resolve();
    },
    Blob,
    URL: {
      createObjectURL(blob) { download = blob; return 'blob:test'; },
      revokeObjectURL() {}
    },
    console
  });
  onReady();

  window.gridApi.county = 'Campbell';
  document.getElementById('download-filtered-csv').click();
  let csv = await download.text();
  assert.equal(csv.split('\n').length - 1, 11);
  assert.ok(!csv.includes('Fayette'));

  window.gridApi.county = 'No match';
  document.getElementById('download-filtered-csv').click();
  csv = await download.text();
  assert.equal(csv.trimEnd().split('\n').length, 1);

  document.getElementById('download-full-csv').click();
  csv = await download.text();
  assert.equal(csv.split('\n').length - 1, 12);
});
