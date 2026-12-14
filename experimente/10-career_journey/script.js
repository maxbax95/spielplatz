const DAY = 86400000;
const today = Date.UTC(2026, 11, 2);
const weekStart = today - 2 * DAY;
const heatStart = weekStart - 25 * 7 * DAY;
const fullDate = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" });
const shortDate = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", timeZone: "UTC" });
const monthName = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" });
const byId = (id) => document.getElementById(id);
const pad = (value) => String(value).padStart(2, "0");

// Fixed sample records keep the design review reproducible.
const employers = ["Fjord Systems", "Studio North", "Form & Field", "Kiteworks", "Meridian", "Orchid Labs", "Basis", "Type Foundry", "Aperture", "Vela"];
const submittedOffsets = [173, 168, 162, 159, 151, 145, 137, 132, 124, 120, 115, 108, 104, 98, 91, 87, 86, 82, 77, 74, 73, 70, 65, 60, 59, 58, 52, 48, 47, 42, 38, 37, 36, 31, 28, 27, 21, 20, 17, 15, 13, 12, 8, 5, 2, 1, 0, 0];
const applications = submittedOffsets.map((offset, index) => ({
  submitted: today - offset * DAY,
  company: employers[index % employers.length],
  status: index === 34 || index === 38 ? "interview scheduled" : index < 35 ? "rejected" : index === 35 ? "withdrawn" : "awaiting response",
}));
const opportunities = [
  { company: "Orchid Labs", role: "Senior Product Designer", status: "saved" },
  { company: "Fieldwork", role: "Product Designer", status: "saved" },
  { company: "Notion", role: "Design Systems Designer", status: "saved" },
  { company: "Linear", role: "Senior Product Designer", status: "saved" },
  { company: "Pitch", role: "Product Designer", status: "saved" },
  { company: "Framer", role: "Staff Product Designer", status: "saved" },
  { company: "Morrow", role: "Product Designer", status: "saved" },
  { company: "Patchwork", role: "Product Designer", status: "closed" },
];
const interviews = [
  { company: "Meridian", date: today - 24 * DAY, round: 1 },
  { company: "Meridian", date: today - 7 * DAY, round: 2 },
  { company: "Aperture", date: today + DAY, round: 1 },
  { company: "Meridian", date: today + 6 * DAY, round: 2 },
];
const weeklyCount = applications.filter(({ submitted }) => submitted >= weekStart).length;
const activeOpportunities = opportunities.filter(({ status }) => status === "saved");
const upcomingInterviews = interviews.filter(({ date }) => date >= today);
const tasks = [
  { title: "Prepare for portfolio interview", note: upcomingInterviews[0].company + " · Portfolio review", date: today, detail: "Select two case studies and outline your role, decisions and results." },
  { title: "Follow up on application", note: "Kiteworks · Product Designer", date: today + 2 * DAY, detail: "Check in with the hiring team about the application submitted last week." },
  { title: "Review saved opportunity", note: activeOpportunities[0].company + " · " + activeOpportunities[0].role, date: today + 3 * DAY, detail: "Review the role requirements and choose a relevant case study before applying." },
];
const milestones = [
  { title: "First second-round interview", kind: "Outcome", date: interviews[1].date },
  { title: "First interview completed", kind: "Effort", date: interviews[0].date },
  { title: "10 applications submitted", kind: "Effort", date: applications[9].submitted },
].sort((a, b) => b.date - a.date);
const activities = new Map();
function recordActivity(date, description) {
  const entries = activities.get(date) ?? [];
  entries.push(description);
  activities.set(date, entries);
}
applications.forEach(({ submitted, company }) => recordActivity(submitted, "Applied to " + company));
interviews.forEach(({ company, date }) => {
  if (date <= today) recordActivity(date, "Interviewed with " + company);
  if (date - DAY <= today) recordActivity(date - DAY, "Prepared for " + company + " interview");
});
const otherActivities = [
  "Researched a company", "Updated portfolio", "Sent a follow-up",
  "Reviewed application documents", "Connected with a peer",
];
let seed = 43;
for (let date = heatStart; date <= today; date += DAY) {
  seed = (seed * 16807) % 2147483647;
  const isWeekend = [0, 6].includes(new Date(date).getUTCDay());
  if (seed % 100 < (isWeekend ? 14 : 49)) {
    recordActivity(date, otherActivities[(seed >>> 7) % otherActivities.length]);
    if (seed % 7 === 0) recordActivity(date, "Researched an open role");
  }
}

function renderMetrics() {
  const metrics = [
    ["Total applications sent", applications.length, "Since " + shortDate.format(applications[0].submitted)],
    ["Applications this week", weeklyCount, "Since Monday"],
    ["Active opportunities", activeOpportunities.length, "Saved for review"],
    ["Upcoming interviews", upcomingInterviews.length, "Next on " + shortDate.format(upcomingInterviews[0].date)],
  ];
  byId("metrics").innerHTML = metrics.map(([label, value, note]) =>
    '<div class="metric"><div class="metric-label">' + label + '</div><div class="metric-value">' + pad(value) +
    '</div><div class="metric-note">' + note + '</div></div>'
  ).join("");
}

function renderLists() {
  byId("task-count").textContent = pad(tasks.length) + " UPCOMING";
  byId("actions").innerHTML = tasks.map(({ title, note, date, detail }) =>
    '<details class="task"><summary class="list-row' + (date === today ? " due" : "") +
    '"><span class="list-row-title">' + title + '<span class="list-row-note">' + note +
    '</span></span><time datetime="' + new Date(date).toISOString().slice(0, 10) + '">' +
    (date === today ? "Today" : shortDate.format(date)) + '</time></summary><p>' + detail + '</p></details>'
  ).join("");
  byId("milestones").innerHTML = milestones.map(({ title, kind, date }) =>
    '<li class="list-row milestone"><svg aria-hidden="true"><use href="#i-diamond"/></svg><span class="list-row-title">' +
    title + '<span class="list-row-note">' + kind + '</span></span><time datetime="' +
    new Date(date).toISOString().slice(0, 10) + '">' + shortDate.format(date) + '</time></li>'
  ).join("");
}

let target = 5;
function renderGoal() {
  const filled = Math.min(weeklyCount, target);
  byId("goal-display").innerHTML =
    '<div class="goal-content"><div class="goal-value"><strong>' + pad(weeklyCount) + '</strong> / ' + pad(target) +
    '<small>APPLICATIONS</small></div><div class="goal-track" role="progressbar" aria-label="Weekly objective" aria-valuenow="' +
    filled + '" aria-valuemin="0" aria-valuemax="' + target + '">' +
    '<i class="filled"></i>'.repeat(filled) + '<i></i>'.repeat(target - filled) +
    '</div><p class="goal-note">' + (filled === target ? "Weekly target reached" : filled + " of " + target + " toward your weekly target") + '</p></div>';
}
const dialog = byId("goal-dialog");
const targetField = byId("weekly-target");
byId("edit-goal").addEventListener("click", () => {
  dialog.returnValue = "";
  targetField.value = target;
  dialog.showModal();
  targetField.select();
});
dialog.addEventListener("close", () => {
  if (dialog.returnValue === "save") {
    target = targetField.valueAsNumber;
    renderGoal();
  }
});

const tooltip = document.createElement("div");
tooltip.className = "tooltip";
tooltip.setAttribute("role", "tooltip");
tooltip.hidden = true;
document.body.append(tooltip);

function showTooltip(content, x, y) {
  tooltip.textContent = content;
  tooltip.hidden = false;
  const { width, height } = tooltip.getBoundingClientRect();
  tooltip.style.left = Math.max(8, Math.min(x + 10, innerWidth - width - 8)) + "px";
  tooltip.style.top = Math.max(8, y - height - 10) + "px";
}
function hideTooltip() {
  tooltip.hidden = true;
}
window.addEventListener("scroll", hideTooltip, { passive: true, capture: true });

function renderHeatmap() {
  const heatmap = byId("heatmap");
  const months = document.createElement("div");
  months.className = "heat-months";
  const weekdays = document.createElement("div");
  weekdays.className = "heat-days";
  weekdays.innerHTML = '<span>Mon</span><span></span><span>Wed</span><span></span><span>Fri</span>';
  weekdays.setAttribute("aria-hidden", "true");
  const cells = document.createElement("div");
  cells.className = "heat-cells";
  let previousMonth = "";
  let total = 0;
  const buttons = [];

  for (let week = 0; week < 26; week++) {
    const monday = heatStart + week * 7 * DAY;
    const month = monthName.format(Math.min(today, monday + 3 * DAY));
    if (month !== previousMonth) {
      const label = document.createElement("span");
      label.textContent = month;
      label.style.gridColumn = (week + 1) + " / span " + Math.min(2, 26 - week);
      months.append(label);
      previousMonth = month;
    }
    for (let day = 0; day < 7; day++) {
      const date = monday + day * DAY;
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "heat-cell";
      cell.disabled = date > today;
      cell.tabIndex = -1;
      cells.append(cell);
      if (cell.disabled) continue;

      const entries = activities.get(date) ?? [];
      total += entries.length;
      cell.dataset.level = Math.min(entries.length, 4);
      const description = fullDate.format(date) + " · " + entries.length + (entries.length === 1 ? " activity" : " activities");
      const content = [description, ...entries].join("\n");
      cell.setAttribute("aria-label", [description, ...entries].join(". "));
      function inspect() {
        const bounds = cell.getBoundingClientRect();
        showTooltip(content, bounds.left + bounds.width / 2, bounds.top);
      }
      cell.addEventListener("focus", inspect);
      cell.addEventListener("blur", hideTooltip);
      cell.addEventListener("pointerenter", inspect);
      cell.addEventListener("pointerleave", hideTooltip);
      cell.addEventListener("click", inspect);
      buttons.push(cell);
    }
  }
  let tabStop = buttons.at(-1);
  tabStop.tabIndex = 0;
  cells.addEventListener("focusin", (event) => {
    tabStop.tabIndex = -1;
    tabStop = event.target;
    tabStop.tabIndex = 0;
  });
  cells.addEventListener("keydown", (event) => {
    const delta = { ArrowRight: 7, ArrowLeft: -7, ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (delta === undefined) return;
    event.preventDefault();
    const index = buttons.indexOf(event.target) + delta;
    buttons[Math.max(0, Math.min(index, buttons.length - 1))].focus();
  });
  heatmap.append(months, weekdays, cells);
  byId("activity-total").textContent = total + " activities logged";
}

const chart = byId("chart");
let range = 90;
let chartModel;
let activeIndex = null;
function renderChart() {
  const start = range === "all" ? applications[0].submitted : today - (range - 1) * DAY;
  const points = [];
  let count = 0;
  for (let date = start; date <= today; date += DAY) {
    while (count < applications.length && applications[count].submitted <= date) count++;
    points.push({ date, count });
  }
  const width = chart.clientWidth;
  const height = chart.clientHeight;
  if (!width || !height) return;
  const left = 34, right = width - 14, top = 14, bottom = height - 25;
  const spread = points.at(-1).count - points[0].count;
  const step = spread > 30 ? 10 : spread > 10 ? 5 : 2;
  const minimum = Math.max(0, Math.floor((points[0].count - 1) / step) * step);
  const maximum = Math.ceil((points.at(-1).count + 1) / step) * step;
  const x = (index) => left + index * (right - left) / (points.length - 1);
  const y = (value) => bottom - (value - minimum) * (bottom - top) / (maximum - minimum);
  const stepPath = points.map(({ count: value }, index) =>
    index === 0 ? "M " + x(index) + " " + y(value) : " H " + x(index) + " V " + y(value)
  ).join("");
  const grid = [];
  for (let value = minimum; value <= maximum; value += step) {
    grid.push('<path d="M' + left + ' ' + y(value) + 'H' + right + '"/><text x="' + (left - 8) +
      '" y="' + (y(value) + 4) + '" text-anchor="end">' + value + '</text>');
  }
  const intervals = width < 410 ? 3 : 5;
  for (let tick = 0; tick <= intervals; tick++) {
    const index = Math.round(tick * (points.length - 1) / intervals);
    const align = tick === 0 ? "start" : tick === intervals ? "end" : "middle";
    grid.push('<path d="M' + x(index) + ' ' + top + 'V' + bottom + '"/><text x="' + x(index) +
      '" y="' + (height - 6) + '" text-anchor="' + align + '">' + shortDate.format(points[index].date) + '</text>');
  }
  chart.innerHTML = '<svg aria-hidden="true" viewBox="0 0 ' + width + ' ' + height + '">' +
    '<g class="chart-grid">' + grid.join("") + '</g><path class="chart-area" d="' + stepPath +
    ' L ' + right + ' ' + bottom + ' H ' + left + ' Z"/><path class="chart-line" d="' + stepPath +
    '"/><circle class="chart-point" r="4" cx="' + right + '" cy="' + y(points.at(-1).count) +
    '"/><g visibility="hidden" data-inspector><path class="crosshair"/><circle class="chart-point" r="4"/></g></svg>';
  chartModel = { points, x, y, left, right, top, bottom, inspector: chart.querySelector("[data-inspector]") };
  activeIndex = null;
  hideTooltip();
}

function inspectChart(index) {
  const { points, x, y, left, right, top, bottom, inspector } = chartModel;
  activeIndex = Math.max(0, Math.min(index, points.length - 1));
  const point = points[activeIndex];
  const px = x(activeIndex), py = y(point.count);
  inspector.setAttribute("visibility", "visible");
  inspector.firstElementChild.setAttribute("d", "M" + px + " " + top + "V" + bottom + " M" + left + " " + py + "H" + right);
  inspector.lastElementChild.setAttribute("cx", px);
  inspector.lastElementChild.setAttribute("cy", py);
  const bounds = chart.getBoundingClientRect();
  showTooltip(fullDate.format(point.date) + "\n" + point.count + " applications submitted", bounds.left + px, bounds.top + py);
}
function clearChartInspection() {
  chartModel?.inspector.setAttribute("visibility", "hidden");
  activeIndex = null;
  hideTooltip();
}
chart.addEventListener("pointermove", (event) => {
  if (!chartModel) return;
  const { left, right, points } = chartModel;
  const offset = event.clientX - chart.getBoundingClientRect().left;
  inspectChart(Math.round((offset - left) / (right - left) * (points.length - 1)));
});
chart.addEventListener("pointerleave", clearChartInspection);
chart.addEventListener("focus", () => {
  if (chartModel) inspectChart(chartModel.points.length - 1);
});
chart.addEventListener("blur", clearChartInspection);
chart.addEventListener("keydown", (event) => {
  if (!chartModel || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  inspectChart((activeIndex ?? chartModel.points.length - 1) + (event.key === "ArrowLeft" ? -1 : 1));
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") clearChartInspection();
});
byId("ranges").addEventListener("click", (event) => {
  if (!event.target.matches("button[data-days]")) return;
  const selection = event.target.dataset.days;
  range = selection === "all" ? selection : Number(selection);
  for (const button of byId("ranges").querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button === event.target));
  }
  renderChart();
});

renderMetrics();
renderGoal();
renderLists();
renderHeatmap();
renderChart();
new ResizeObserver(renderChart).observe(chart);
