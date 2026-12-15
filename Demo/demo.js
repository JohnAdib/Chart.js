(async function () {
  const assets = 'https://cdn.jsdelivr.net/gh/JohnAdib/Chart.js@d6791f98087e11bed806274aa48bbc4f89e3a11f/Demo/';
  const before = await import(assets + 'chart-before.mjs');
  const after = await import(assets + 'chart-after.mjs');
  const versions = [['before', before], ['after', after]];
  versions.forEach(([, library]) => library.Chart.register(...library.registerables));

  const values = [32, 49, 40, 62, 51, 66, 55, 72, 59, 78, 67, 86];
  const labels = values.map((_, index) => String(index + 1));
  const modes = {
    auto: {autoSkip: true, autoSkipPadding: 24},
    callback: {autoSkip: false, callback: (_, index) => index % 2 ? null : labels[index]},
    all: {autoSkip: false}
  };
  const width = document.querySelector('#chart-width');
  const mode = document.querySelector('#tick-labels');
  const charts = new Map();

  function render() {
    document.querySelector('#width-value').textContent = width.value + ' px';
    for (const [id, library] of versions) {
      charts.get(id)?.destroy();
      const canvas = document.getElementById(id);
      canvas.width = Number(width.value);
      canvas.height = 135;
      const chart = new library.Chart(canvas, {
        type: 'bar',
        data: {
          labels,
          datasets: [{data: values, backgroundColor: '#92b8f2ab', borderColor: '#426eb8', borderWidth: 1}]
        },
        options: {
          responsive: false,
          animation: false,
          plugins: {legend: {display: false}},
          scales: {
            x: {
              offset: true,
              grid: {offset: true, color: '#64748b'},
              ticks: {minRotation: 0, maxRotation: 0, ...modes[mode.value]}
            },
            y: {display: false, max: 94}
          }
        }
      });
      charts.set(id, chart);
      const scale = chart.scales.x;
      const centers = labels.map((_, index) => scale.getPixelForValue(index));
      const lines = scale._computeGridLineItems(chart.chartArea);
      const overlaps = lines.filter(line => centers.some(center => Math.abs(line.x1 - center) < 0.75)).length;
      const result = document.getElementById(id + '-result');
      result.dataset.overlaps = overlaps;
      result.textContent = overlaps + (overlaps === 1 ? ' grid line crosses' : ' grid lines cross') + ' a bar center';
    }
  }

  width.addEventListener('input', render);
  mode.addEventListener('change', render);
  render();
  document.querySelector('#status').textContent = '';
})().catch(error => {
  document.querySelector('#status').textContent = 'Could not load the demo: ' + error.message;
});

