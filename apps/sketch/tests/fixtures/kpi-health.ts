export function kpiHealthFixture({
  shared = false,
  divided = true,
  grid = true,
  wrappers = false,
  colour = false,
  icon = false,
  hidden = false,
  count = 2,
  label = 'Open',
  value = '25',
  prominent = true,
} = {}) {
  const cards = Array.from({ length: count }, () => {
    const card = `<div data-slot="card" style="border:1px solid #ddd;border-radius:${divided ? 0 : 8}px;${hidden ? 'display:none;' : ''}">
      <p>${label}</p>
      <h4 style="font-size:${prominent ? 34 : 14}px;color:${colour ? 'rgb(25, 118, 210)' : 'rgb(0, 0, 0)'}">${value}<span> orders</span></h4>
      <p style="font-size:14px;color:rgb(2, 136, 209)">10 orders in review</p>
      ${icon ? '<svg class="tabler-icon" width="16" height="16"></svg>' : ''}
    </div>`
    return wrappers ? `<div>${card}</div>` : card
  }).join('')
  const group = `<div class="${grid ? 'grid' : ''}" style="display:flex;gap:8px">${cards}</div>`
  return `<body style="font-size:14px">${shared ? `<div data-slot="card">${group}</div>` : group}</body>`
}
