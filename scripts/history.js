const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const year = 2026;

document.addEventListener("DOMContentLoaded", () => {
    const cached = localStorage.getItem("contributions");
    const cachedTime = localStorage.getItem("contributionsTime");
    const now = new Date().getTime();

    if (cached && cachedTime && now - cachedTime < 3600000) {
        draw(JSON.parse(cached));
        return;
    }

    fetch("https://github-contributions-api.jogruber.de/v4/jerynv?y=last")
        .then(response => response.json())
        .then(data => {
            localStorage.setItem("contributions", JSON.stringify(data));
            localStorage.setItem("contributionsTime", now);
            draw(data);
        })
        .catch(() => {
            document.querySelector(".history").remove();
        });
});

function draw(data) {
    const grid = document.querySelector(".history-grid");
    const labels = document.querySelector(".history-months");
    const total = document.querySelector(".history-total");
    const days = {};
    const today = new Date();
    let start = new Date(year, 0, 1);
    let end = new Date(year, 11, 31);
    let range = `in ${year}`;

    if (today.getFullYear() != year) {
        start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 364);
        end = today;
        range = "in the last year";
    }

    data.contributions.forEach(day => {
        days[day.date] = day;
    });

    const offset = start.getDay();
    const date = new Date(start);
    let index = offset;
    let count = 0;

    for (let i = 0; i < offset; i++) {
        grid.appendChild(document.createElement("span"));
    }

    while (date <= end) {
        const key = stamp(date);
        const day = days[key] || { count: 0, level: 0 };
        const cell = document.createElement("span");
        cell.className = date > today ? "cell future" : `cell l${day.level}`;
        cell.dataset.date = key;
        cell.dataset.count = day.count;
        grid.appendChild(cell);
        count += day.count;

        if (date.getDate() == 1) {
            const label = document.createElement("span");
            label.textContent = months[date.getMonth()];
            label.style.gridColumn = Math.floor(index / 7) + 1;
            labels.appendChild(label);
        }

        date.setDate(date.getDate() + 1);
        index++;
    }

    const weeks = Math.ceil(index / 7);
    grid.style.gridTemplateColumns = `repeat(${weeks}, 1fr)`;
    labels.style.gridTemplateColumns = `repeat(${weeks}, 1fr)`;

    const summary = `${count.toLocaleString()} contributions ${range}`;
    total.textContent = summary;

    grid.onmouseover = (e) => {
        const cell = e.target;
        if (!cell.dataset.date) return;
        const [y, m, d] = cell.dataset.date.split("-");
        const n = Number(cell.dataset.count);
        total.textContent = `${n || "No"} contribution${n == 1 ? "" : "s"} on ${months[m - 1]} ${Number(d)}, ${y}`;
    };
    grid.onmouseleave = () => {
        total.textContent = summary;
    };

    document.querySelector(".history").classList.add("loaded");
}

function stamp(date) {
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${m}-${d}`;
}
