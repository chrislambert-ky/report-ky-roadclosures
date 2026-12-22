import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

function createTablePage(records) {
  const html = readFileSync(new URL('../html/analysis_by_table.html', import.meta.url), 'utf8');
  const script = html.match(/<script>\s*(let gridApi = null;[\s\S]*?)<\/script>/)?.[1];
  assert.ok(script, 'Table script not found');

  const elements = new Map();
  let download;
  let onReady;
  const document = {
    getElementById(id) {
      if (!elements.has(id)) {
        elements.set(id, {
          value: '',
          addEventListener(event, callback) { this[event] = callback; },
          replaceChildren() {},
          add() {}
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
      this.filter = () => true;
      this.events = {};
    }
    getRows() { return []; }
    on(name, callback) { this.events[name] = callback; }
    setFilter(filter) { this.filter = filter; }
    clearFilter() { this.filter = () => true; }
    getData(range) {
      return range === 'active' ? this.data.filter(this.filter) : this.data;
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
    Option: class { constructor(text, value) { this.text = text; this.value = value; } },
    URL: {
      createObjectURL(blob) { download = blob; return 'blob:test'; },
      revokeObjectURL() {}
    },
    console
  });
  onReady();
  return { document, table: window.gridApi, getDownload: () => download };
}

test('table CSV downloads use all filtered rows, including matches beyond the current page', async () => {
  const records = Array.from({ length: 12 }, (_, index) => ({
    County_Name: index < 11 ? 'Campbell' : 'Fayette',
    Road_Name: `Road ${index}`
  }));
  const { document, getDownload } = createTablePage(records);
  const county = document.getElementById('table-county');

  county.value = 'Campbell';
  county.change();
  document.getElementById('download-filtered-csv').click();
  let csv = await getDownload().text();
  assert.equal(csv.split('\n').length - 1, 11);
  assert.ok(!csv.includes('Fayette'));

  county.value = 'No match';
  county.change();
  document.getElementById('download-filtered-csv').click();
  csv = await getDownload().text();
  assert.equal(csv.trimEnd().split('\n').length, 1);

  document.getElementById('download-full-csv').click();
  csv = await getDownload().text();
  assert.equal(csv.split('\n').length - 1, 12);
});

test('table search and selectors combine and clear together', () => {
  const { document, table } = createTablePage([
    { County_Name: 'Campbell', Route_Prefix: 'KY', Road_Name: 'Flagg Springs' },
    { County_Name: 'Campbell', Route_Prefix: 'US', Road_Name: 'Flagg Road' },
    { County_Name: 'Fayette', Route_Prefix: 'KY', Road_Name: 'Flagg Road' }
  ]);
  const search = document.getElementById('table-search');
  const county = document.getElementById('table-county');
  const route = document.getElementById('table-route');
  search.value = 'FLAGG';
  county.value = 'Campbell';
  route.value = 'KY';
  search.input();
  assert.equal(table.getData('active').length, 1);
  assert.equal(table.getData('active')[0].Road_Name, 'Flagg Springs');

  document.getElementById('clear-table-filters').click();
  assert.equal(search.value, '');
  assert.equal(county.value, '');
  assert.equal(route.value, '');
  assert.equal(table.getData('active').length, 3);
});

test('row details display the selected closure and close when filtered out', () => {
  const record = { County_Name: 'Campbell', Road_Name: 'Flagg Road', latitude: 0, longitude: -84, Comments: '<closed>' };
  const { document, table } = createTablePage([record]);
  const classes = new Set();
  const element = { classList: { add: value => classes.add(value), remove: value => classes.delete(value) } };
  table.events.rowClick({}, { getData: () => record, getElement: () => element });
  assert.equal(document.getElementById('detailDrawer').hidden, false);
  assert.equal(document.getElementById('drawerCoords').textContent, '0, -84');
  assert.equal(document.getElementById('drawerComments').textContent, '<closed>');
  assert.ok(classes.has('inspecting'));

  table.events.dataFiltered([], []);
  assert.equal(document.getElementById('detailDrawer').hidden, true);
  assert.equal(classes.size, 0);
});

test('map selection excludes selected rows hidden by a table filter', () => {
  const html = readFileSync(new URL('../html/analysis_by_maptable.html', import.meta.url), 'utf8');
  const functions = html.match(/function syncMapFromTable\([\s\S]*?(?=function initializeTable\()/)?.[0];
  assert.ok(functions, 'Map selection functions not found');
  const hidden = { County_Name: 'Pike' };
  const visible = { County_Name: 'Campbell' };
  let rendered;
  const context = {
    hidden,
    visible,
    renderMap(rows) { rendered = rows; }
  };
  runInNewContext(`
    let currentTableRows = [hidden];
    let selectedMapRecords = [];
    let selectedRowElements = [];
    ${functions}
    function row(data) {
      const classes = new Set();
      const element = {
        classList: {
          contains: name => classes.has(name),
          add: name => classes.add(name),
          remove: name => classes.delete(name)
        },
        querySelector: () => null
      };
      return { getData: () => data, getElement: () => element };
    }
    toggleSelectedRow(row(hidden));
    syncMapFromTable([], [row(visible)]);
    toggleSelectedRow(row(visible));
  `, context);
  assert.equal(rendered.length, 1);
  assert.equal(rendered[0], visible);
});
