# Interactive Report for Road Closures

**Hosted version:** [https://chrislambert-ky.github.io/report-ky-roadclosures/](https://chrislambert-ky.github.io/report-ky-roadclosures/)

## Choose your path

- **Just exploring the analysis?** Open the [hosted report](https://chrislambert-ky.github.io/report-ky-roadclosures/). No clone or setup is needed.
- **Using the Python tools or notebook?** Start with the [Python workflow guide](./python/README.md).
- **Developing the website or refreshing its data?** Follow the [web and data workflow guide](./docs/web-and-data-workflow.md).

## Repository map

- `python/` contains the Python ETL, analysis notebook, tests, and data dictionary.
- `index.html`, `html/`, `css/`, `js/`, and `images/` make up the static website currently published from the repository root.
- `etl_data.js` enriches the Python output for the website.
- `data-reportready/` contains the CSV, Excel, and Parquet report datasets; `data/` contains JSON used by the website and earlier pipeline outputs.
- `.github/workflows/etl_update.yml` runs the full data refresh nightly.
- `docs_js/` contains reference examples and source snapshots, not the active website or ETL workflow.

### Personal Disclaimer:
- _While I am an employee of the Kentucky Transportation Cabinet, this analysis of road closure data is not an official KYTC analysis.  This project exists for me to learn and grow my skills in web development (HTML, CSS, Javascript)._
- _My background is in:_
  - IT Project Manager / Data Analyst
  - SQL (Google BigQuery, Oracle)
  - BI Tools (Looker Studio, Tableau, PowerBI).
  - Python ETLs
### Data Disclaimer:
- _There are many factors that contribute to road closures that are not disclosed in this dataset. This dataset is not a complete or comprehensive list of all road closures and/or damaged roadways. These are only the reports that were verified by the Transportation Operations Center in real time and displayed on the GoKY website. As an employee of KYTC, I want to promote safety and mobility for everyone and I encourage you to use the following resources:_<br>
- **_"Know before you go" Real-Time Traveler Information can be found at [GoKY](https://goky.ky.gov)_**
- **_KYTC also shares real-time data with [Waze](https://www.waze.com/en/live-map/)._**

**-_Chris Lambert_**

### Project Outline:

- This project combines the original Python analysis and ETL with the interactive web report. The live site remains a static [GitHub Pages](https://pages.github.com/) site and continues to update nightly through [GitHub Actions](https://github.com/features/actions).

## Introduction

**Goal:** Build a responsive analysis project around historic road-closure data from the [Kentucky Transportation Cabinet](https://transportation.ky.gov/Pages/Home.aspx). A Python ETL cleans the annual source files and publishes CSV, Excel, and Parquet datasets. A Node.js ETL enriches the records through the KYTC [Spatial API](https://kytc-api-v100-lts-qrntk7e3ra-uc.a.run.app/docs) for the interactive static website. The hosted report combines count and duration analysis in one dashboard.

**Objective:**
  - Retrieve and clean yearly CSV road-closure data.
  - Export a consistent report dataset and reprocess locations with current roadway attributes.
  - Provide an interactive dashboard to explore closure counts and duration by year, month, district, and county.
  - Let users filter and compare data with linked time and geography controls.

**Tools and Technologies:** 
- [Node.js](https://nodejs.org/en)
- Python, pandas, and Jupyter
- [Geospatial API provided by KYTC](https://kytc-api-v100-lts-qrntk7e3ra-uc.a.run.app/docs)
- [HTML](https://developer.mozilla.org/en-US/docs/Web/HTML) / [CSS](https://developer.mozilla.org/en-US/docs/Web/CSS) / [Javascript](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
- [Apache eCharts](https://echarts.apache.org/en/index.html)
- [Leaflet](https://leafletjs.com/) and [Leaflet.markercluster](https://github.com/Leaflet/Leaflet.markercluster)
- [Tabulator](https://tabulator.info/) for compact interactive tables
- [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) for client-side data caching and refresh
- [Free Icons org](https://www.freeicons.org/)


## [Code:You](https://code-you.org/) Capstone Requirements Covered in This Project ##

- **Complete (Rating: Easy)** Analyze data that is stored in arrays, objects, sets or maps and display information about it in your app.<br>
**Demonstrated in:**
  - [Analysis Dashboard](./html/analysis_dashboard.html)
  - [Map View](./html/analysis_by_map.html)
  - [Table View](./html/analysis_by_table.html)
- **Complete (Rating:Easy)** Create a function that accepts two or more input parameters and returns a value that is calculated or determined by the inputs.  Basic math functions don’t count (e.g. addition, etc).<br>
**Demonstrated in:**
  - [`etl_data.js`](./etl_data.js)
  - [Analysis Dashboard](./html/analysis_dashboard.html)
- **Complete (Rating: Easy/Intermediate)** Visualize data in a user friendly way. (e.g. graph, chart, etc).  This can include using libraries like ChartJS<br>
**Demonstrated in:**
  - [Analysis Dashboard](./html/analysis_dashboard.html)
  - [Map View](./html/analysis_by_map.html)
  - [Table View](./html/analysis_by_table.html)
- **Complete (Intermediate)** Calculate and display data based on an external factor (ex: get the current date, and display how many days remaining until some event)<br>
**Demonstrated in:**
  - [`etl_data.js`](./etl_data.js)
- **Complete (Intermediate/Hard)** Persist data to an internal API and make the stored data accessible in your app. (including after reload/refresh).  This can be achieved either by using local storage or building your own API that stores data into a JSON file.<br>
**Demonstrated in:**
  - [`etl_data.js`](./etl_data.js)
- **Complete (Rating: Easy/Intermediate)** Implement modern interactive UI features (e.g. table/data sorting, autocomplete, drag-and-drop, calendar-date-picker, etc).<br>
**Demonstrated in:**
  - [Map View](./html/analysis_by_map.html)
  - [Table View](./html/analysis_by_table.html)



## Local development and data refresh

### Preview the website

The site is static and the generated JSON is already included, so you do not need to install Node.js or run the ETL just to browse it locally. With Python installed, run this from the repository root:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000/>. An internet connection is still needed for browser libraries and map tiles loaded from external services.

### Run the Python workflow

See the [Python workflow guide](./python/README.md) for installing its dependencies, running the ETL or notebook, and finding the generated report datasets. This path does not require Node.js.

### Refresh all datasets

This is the contributor path for regenerating both the downloadable report datasets and the website JSON. It requires Python 3.11 or newer, Node.js 20 or newer, and internet access to fetch source data and call the KYTC API. Create and activate a virtual environment as described in the [Python workflow guide](./python/README.md), then run:

```bash
python -m pip install -r python/requirements.txt
npm ci
python -m unittest discover -s python/tests
npm test
npm run update-data
```

The refresh runs the Python source-data pipeline followed by Node.js spatial enrichment. The report-ready CSV, Excel, and Parquet files are written to [`data-reportready/`](./data-reportready), and the site JSON is written to [`data/data_v4_final_roadclosures.json`](./data/data_v4_final_roadclosures.json). These commands replace generated datasets. See the [web and data workflow guide](./docs/web-and-data-workflow.md) for details.

To run only the Python stage, use `python python/etl_pipeline.py`. It normally downloads annual files from 2021 through the current year; `--source-dir` reads annual CSVs from a local directory instead, and `--start-year` changes the first year. Run `python python/etl_pipeline.py --help` for the options.

The original Python repository remains available for its raw/clean archives, legacy notebook, and Power BI files: [analysis-ky-roadclosures](https://github.com/chrislambert-ky/analysis-ky-roadclosures).

## Core Features

### Data processing and refresh

- The Python ETL reads annual KYTC CSVs, extracts coordinates, normalizes timestamps to Eastern time, calculates duration, removes invalid records, and deduplicates snapshots by keeping the latest end date. See the [data dictionary](./python/data_dictionary.md) for field definitions and timestamp details.
- The Node.js ETL reads the report-ready CSV and uses the [KYTC Route API](https://kytc-api-v100-lts-qrntk7e3ra-uc.a.run.app/docs) to enrich coordinates with district, county, route, road name, milepoint, and snap status. Records without a route match or with API errors retain an `api_error` field.
- Enrichment writes progress to a temporary JSON file after each batch, then replaces the website JSON when processing finishes.
- The [GitHub Actions workflow](./.github/workflows/etl_update.yml) runs both stages daily at 05:30 UTC and commits updated datasets. The scheduled start is 12:30 a.m. Eastern Standard Time or 1:30 a.m. Eastern Daylight Time; completion depends on processing time.
- Analysis pages cache the website dataset in IndexedDB. They reuse a cache fetched on the current Eastern date, try to refresh an older cache, and can display stale cached data if that refresh fails. The map and table pages also provide a **Refresh Data** button.

### Website views

The home page links to the dashboard, Map + Table View, Table View, and About page. The additional views below can also be opened directly.

### Analysis Dashboard

The [Analysis Dashboard](./html/analysis_dashboard.html) combines the former Count and Duration pages. Choose **Count of closures** or **Total duration (hours)**, then use the Year, Month, District, and County filters to focus the charts. Summary cards show closure count and total duration for the selection. Selecting a district limits the county list and county chart to that district; selecting a county also selects its district. Selecting a bar in any chart cross-filters the other charts.

Chart options include showing or hiding values on the bars, ordering district and county bars by value or alphabetically, and choosing the top 10, 15, or 20 counties. **Reset** restores the default controls. The old [Count URL](./html/analysis_by_count.html) and [Duration URL](./html/analysis_by_duration.html) redirect to this dashboard with the corresponding measure selected.

### Map + Table View

The [Map + Table View](./html/analysis_by_maptable.html) combines a Leaflet map and a paginated Tabulator table:

- Filter by year, district, county, and route prefix, or use the table's column filters. The map updates to match the filtered table.
- Select one or more table rows or checkboxes to show those records on the map. The map displays the number of mapped records; its markers provide closure details.
- Toggle marker clustering, clear filters and selection, refresh the cached data, or download the full or filtered dataset as CSV.

### Table and additional views

- [Table View](./html/analysis_by_table.html) provides a sortable, paginated table with global search, county and route-prefix selectors, column filters, a data refresh button, and full or filtered CSV downloads. Select a row to inspect its closure details and copy its coordinates; keyboard users can focus a row and press Enter or Space.
- [Map View](./html/analysis_by_map.html) is a standalone map with year, district, county, and route-prefix filters, optional clustering, marker details, and data refresh.
- [Grid.js comparison](./html/analysis_by_table_gridjs.html) offers global search, column filters, sorting, pagination, refresh, and filtered CSV export.
- [Power BI](./html/powerbi.html) embeds the Power BI report. The [About page](./html/about.html) provides project background.

## Under Development
The following items are still being improved or are planned for future releases:
- Continue to enhance dashboard UI/UX and interactivity
  - Add County and/or KYTC District polygons to map view.
  - Add pivot table functionality for table view users.

## AI Use Disclaimer:
- The current [`etl_data.js`](./etl_data.js) script is my work.  After reading the [Code:You](https://code-you.org/) AI policy, I felt like I should revert back to that version to better represent what I've learned.  Lol... and when I say **my** work: I mean that I had to search for things, piece together examples, iterate through error messages, look through python code and try to translate functions into Javascript, and even ask questions of coworkers/developers.
- The AI-assisted script is retained as [`js/etl_data_ai_copy.js`](./js/etl_data_ai_copy.js) for reference; the current update workflow runs [`etl_data.js`](./etl_data.js), not that copy. The retained script documents the API batch-processing experiments and the AI-assisted troubleshooting that helped resolve them.
