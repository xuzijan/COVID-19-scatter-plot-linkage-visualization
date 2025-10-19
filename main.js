(function () {
  const CSV_PATH = 'full_data.csv';
  const EXCLUDE_LOCATIONS = new Set([
    'World', 'Africa', 'Asia', 'Europe', 'European Union', 'North America', 'South America', 'Oceania', 'International'
  ]);
  const AGGREGATE_EXACT = [
    'World', 'Africa', 'Asia', 'Europe', 'European Union', 'North America', 'South America', 'Oceania', 'International',
    'High income', 'Low income', 'Lower middle income', 'Upper middle income'
  ];
  const margin = { top: 30, right: 20, bottom: 50, left: 60 };
  const width = 520;
  const height = 380;
  const tooltip = d3.select('#tooltip');
  const tooltipPeer = d3.select('#tooltip-peer');
  const color = d3.scaleOrdinal(d3.schemeTableau10);
  const pointRefs = {
    total: new Map(),
    newly: new Map(),
  };

  const slider = document.getElementById('date-slider');
  const sliderDate = document.getElementById('slider-date');

  let allDates = [];
  let byDateArr = new Map(); 

  d3.csv(CSV_PATH, d3.autoType).then((rows) => {
    if (!rows || rows.length === 0) throw new Error('CSV 为空或无法解析');
    const AGGREGATE_EXACT = [
      'World', 'Africa', 'Asia', 'Europe', 'European Union', 'North America', 'South America', 'Oceania', 'International',
      'High income', 'Low income', 'Lower middle income', 'Upper middle income'
    ];
    rows = rows.filter((d) => {
      if (!d.location) return false;
      return !AGGREGATE_EXACT.includes(d.location.trim());
    });

    byDateArr = d3.group(rows, d => d.date);
    allDates = Array.from(byDateArr.keys()).sort((a, b) => new Date(a) - new Date(b));

    slider.min = 0;
    slider.max = allDates.length - 1;
    slider.value = allDates.length - 1;  
  updateChartsByDate(allDates.length - 1);

  const countryCountSpan = document.createElement('span');
  countryCountSpan.id = 'country-count';
  countryCountSpan.style.marginLeft = '16px';
  sliderDate.parentNode.appendChild(countryCountSpan);

    slider.addEventListener('input', (e) => {
      updateChartsByDate(Number(slider.value));
    });

    window.addEventListener('resize', debounce(() => {
      updateChartsByDate(Number(slider.value));
    }, 200));
  }).catch((err) => {
    console.error(err);
    d3.select('main').append('p').attr('class', 'error').text('数据加载失败：' + err.message);
  });

  function updateChartsByDate(idx) {
    if (!allDates[idx]) return;
    const dateStr = allDates[idx];
    const fmtDate = d3.timeFormat('%Y-%m-%d');
    const showDate = fmtDate(new Date(dateStr));
    sliderDate.textContent = showDate;

    const rows = byDateArr.get(dateStr) || [];
    for (const d of rows) {
      ['total_cases', 'total_deaths', 'new_cases', 'new_deaths', 'weekly_cases', 'weekly_deaths']
        .forEach((k) => { d[k] = typeof d[k] === 'number' ? d[k] : +d[k]; });
      d.cfr = (d.total_cases > 0) ? (d.total_deaths / d.total_cases) : 0;
    }

    const countryCountSpan = document.getElementById('country-count');
    if (countryCountSpan) countryCountSpan.textContent = `（国家数：${rows.length}）`;

    if (!updateChartsByDate._charts) {
      updateChartsByDate._charts = {
        total: createScatter({
          container: '#chart-total',
          xKey: 'total_cases',
          yKey: 'total_deaths',
          titleX: 'Total Cases',
          titleY: 'Total Deaths',
          id: 'total',
        }),
        newly: createScatter({
          container: '#chart-new',
          xKey: 'new_cases',
          yKey: 'new_deaths',
          titleX: 'New Cases',
          titleY: 'New Deaths',
          id: 'newly',
        })
      };
    }
    updateChartsByDate._charts.total.render(rows);
    updateChartsByDate._charts.newly.render(rows);
  }

  function createScatter({ container, xKey, yKey, titleX, titleY, id }) {
    const root = d3.select(container);

    function render(data) {
      root.selectAll('*').remove();

      const rect = root.node().getBoundingClientRect();
      const w = Math.max(width, rect.width || width);
      const h = height;

      const innerW = w - margin.left - margin.right;
      const innerH = h - margin.top - margin.bottom;

      const svg = root.append('svg')
        .attr('width', w)
        .attr('height', h);

      const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

      const xValues = data.map((d) => mathMaxPos(d[xKey]));
      const yValues = data.map((d) => mathMaxPos(d[yKey]));

      const x = d3.scaleLog()
        .domain(safeLogDomain(xValues))
        .range([0, innerW])
        .nice();

      const y = d3.scaleLog()
        .domain(safeLogDomain(yValues))
        .range([innerH, 0])
        .nice();

      const xAxis = d3.axisBottom(x).ticks(10, '~s');
      const yAxis = d3.axisLeft(y).ticks(10, '~s');

      g.append('g')
        .attr('transform', `translate(0,${innerH})`)
        .attr('class', 'axis x-axis')
        .call(xAxis)
        .append('text')
        .attr('class', 'axis-title')
        .attr('x', innerW)
        .attr('y', 36)
        .attr('fill', '#333')
        .attr('text-anchor', 'end')
        .text(titleX);

      g.append('g')
        .attr('class', 'axis y-axis')
        .call(yAxis)
        .append('text')
        .attr('class', 'axis-title')
        .attr('x', 0)
        .attr('y', -10)
        .attr('fill', '#333')
        .attr('text-anchor', 'start')
        .text(titleY);

      // 点
      const dots = g.append('g').attr('class', 'dots');

      const sel = dots.selectAll('circle')
        .data(data, (d) => d.location);

      sel.enter()
        .append('circle')
        .attr('class', 'dot')
        .attr('r', 4)
        .attr('cx', (d) => x(mathMaxPos(d[xKey])))
        .attr('cy', (d) => y(mathMaxPos(d[yKey])))
        .attr('fill', (d) => color(d.location))
        .attr('data-loc', (d) => d.location)
  .on('mouseenter', function (event, d) { handleEnter(this, event, d, { x, y, xKey, yKey, id }); })
  .on('mousemove', function (event, d) { handleMove(this, event, d, { x, y, xKey, yKey, id }); })
  .on('mouseleave', function (event, d) { handleLeave(this, event, d, { x, y, xKey, yKey, id }); });

      const map = (id === 'total') ? pointRefs.total : pointRefs.newly;
      map.clear();
      root.selectAll('circle.dot').each(function () {
        const loc = this.getAttribute('data-loc');
        if (loc) map.set(loc, d3.select(this));
      });

      g.append('g')
        .attr('class', 'grid x-grid')
        .attr('transform', `translate(0,${innerH})`)
        .call(d3.axisBottom(x).tickSize(-innerH).tickFormat(''));

      g.append('g')
        .attr('class', 'grid y-grid')
        .call(d3.axisLeft(y).tickSize(-innerW).tickFormat(''));
    }

    return { render };
  }

  function mathMaxPos(v) {
    return (typeof v === 'number' && v > 0) ? v : 0.5;
  }

  function handleEnter(node, event, d, ctx) {
    const { id } = ctx;
    d3.select(node).classed('hovered', true).attr('r', 6).raise();
    crossHighlight(d.location, id, true);
    showTooltip(event, d, ctx);
  }

  function handleMove(node, event, d, ctx) {
    updateTooltip(event, d, ctx);
  }

  function handleLeave(node, event, d, ctx) {
    const { id } = ctx;
    d3.select(node).classed('hovered', false).attr('r', 4);
    crossHighlight(d.location, id, false);
    hideTooltip();
  }

  function crossHighlight(location, fromId, on) {
    const otherMap = fromId === 'total' ? pointRefs.newly : pointRefs.total;
    const sel = otherMap.get(location);
    if (sel) {
      sel.classed('peer-hovered', on);
      sel.attr('r', on ? 7 : 4);
      if (on) {
        sel.raise();
        const node = sel.node();
        const d = sel.datum();
        if (d && node) {
          const otherXKey = fromId === 'total' ? 'new_cases' : 'total_cases';
          const otherYKey = fromId === 'total' ? 'new_deaths' : 'total_deaths';
          showPeerTooltip(node, d, { xKey: otherXKey, yKey: otherYKey });
        }
      } else {
        hidePeerTooltip();
      }
    }
  }

  function showTooltip(event, d, { xKey, yKey }) {
    const cfr = d.cfr ? (d.cfr * 100).toFixed(2) + '%' : 'N/A';
    const html = `
      <div class="tt-name">${d.location}</div>
      <div class="tt-row"><span>${xKey}</span>: <b>${formatNum(d[xKey])}</b></div>
      <div class="tt-row"><span>${yKey}</span>: <b>${formatNum(d[yKey])}</b></div>
      <div class="tt-row"><span>CFR</span>: <b>${cfr}</b></div>
    `;
    tooltip.html(html).style('opacity', 1);
    updateTooltip(event, d, { xKey, yKey });
  }

  function updateTooltip(event) {
    const [pageX, pageY] = [event.pageX, event.pageY];
    tooltip
      .style('left', pageX + 12 + 'px')
      .style('top', pageY + 12 + 'px');
  }

  function hideTooltip() {
    tooltip.style('opacity', 0);
  }

  function showPeerTooltip(node, d, { xKey, yKey }) {
    const cfr = d.cfr ? (d.cfr * 100).toFixed(2) + '%' : 'N/A';
    const html = `
      <div class="tt-name">${d.location}</div>
      <div class="tt-row"><span>${xKey}</span>: <b>${formatNum(d[xKey])}</b></div>
      <div class="tt-row"><span>${yKey}</span>: <b>${formatNum(d[yKey])}</b></div>
      <div class="tt-row"><span>CFR</span>: <b>${cfr}</b></div>
    `;
    tooltipPeer.html(html).style('opacity', 1);
    
    const rect = node.getBoundingClientRect();
    const pageX = rect.left + window.scrollX + rect.width / 2;
    const pageY = rect.top + window.scrollY + rect.height / 2;
    
    tooltipPeer
      .style('left', pageX + 12 + 'px')
      .style('top', pageY + 12 + 'px');
  }

  function hidePeerTooltip() {
    tooltipPeer.style('opacity', 0);
  }

  function formatNum(v) {
    if (v == null || isNaN(v)) return 'N/A';
    return d3.format(',')(v);
  }
  
  function safeLogDomain(values){
    let [min, max] = d3.extent(values);
    min = Math.max(0.5, min || 0.5);
    max = Math.max(min, max || min);
    if (max === min) {
      max = min * 10;
    }
    return [min, max];
  }
  
  function debounce(fn, delay){
    let t;
    return function(...args){
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, args), delay);
    };
  }
})();
