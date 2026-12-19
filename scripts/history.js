const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const year = 2026;

document.addEventListener("DOMContentLoaded", async () => {
    const grid = document.querySelector(".history-grid");
    const labels = document.querySelector(".history-months");
    const total = document.querySelector(".history-total");
    const cells = {};
    const today = new Date();
    let start = new Date(year, 0, 1);
    let end = new Date(year, 11, 31);
    let range = `in ${year}`;

    if (today.getFullYear() != year) {
        start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 364);
        end = today;
        range = "in the last year";
    }

    const offset = start.getDay();
    const date = new Date(start);
    let index = offset;

    for (let i = 0; i < offset; i++) {
        grid.appendChild(document.createElement("span"));
    }

    while (date <= end) {
        const cell = document.createElement("span");
        cell.className = date > today ? "cell future" : "cell";
        cell.dataset.date = stamp(date);
        cells[cell.dataset.date] = cell;
        grid.appendChild(cell);

        if (date.getDate() == 1) {
            const label = document.createElement("span");
            label.textContent = months[date.getMonth()];
            label.style.gridColumn = Math.floor(index / 7) + 1;
            labels.appendChild(label);
        }

        date.setDate(date.getDate() + 1);
        index++;
    }

    let count = 0;
    try {
        const days = await getContributions();
        for (const day of days) {
            const cell = cells[day.date];
            if (!cell) continue;
            cell.dataset.count = day.count;
            cell.classList.add(`l${day.level}`);
            count += day.count;
        }
    } catch {
        total.textContent = "Contributions unavailable";
        return;
    }

    const summary = `${count.toLocaleString()} contributions ${range}`;
    total.textContent = summary;

    grid.onmouseover = (e) => {
        const cell = e.target;
        if (!cell.dataset.count) {
            total.textContent = summary;
            return;
        }
        const [y, m, d] = cell.dataset.date.split("-");
        const n = Number(cell.dataset.count);
        total.textContent = `${n || "No"} contribution${n == 1 ? "" : "s"} on ${months[m - 1]} ${Number(d)}, ${y}`;
    };
    grid.onmouseleave = () => {
        total.textContent = summary;
    };
});

async function getContributions() {
    const cached = localStorage.getItem("contributions");
    const cachedTime = localStorage.getItem("contributionsTime");
    if (cached && Date.now() - cachedTime < 3600000) {
        return JSON.parse(cached).contributions;
    }

    const response = await fetch("https://github-contributions-api.jogruber.de/v4/jerynv?y=last");
    if (!response.ok) throw new Error(response.status);

    const data = await response.json();
    if (!Array.isArray(data.contributions)) throw new Error("Missing contributions");
    localStorage.setItem("contributions", JSON.stringify(data));
    localStorage.setItem("contributionsTime", Date.now());
    return data.contributions;
}

function stamp(date) {
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${m}-${d}`;
}
