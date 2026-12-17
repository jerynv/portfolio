const root = document.documentElement;

function setMode(mode) {
    root.dataset.mode = mode;
    root.style.setProperty("--mode", mode == "dark" ? "0,0,0" : "255,255,255");
    root.style.setProperty("--text", mode == "dark" ? "255,255,255" : "0,0,0");
}

setMode(localStorage.getItem("color") || "light");
