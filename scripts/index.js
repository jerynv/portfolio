document.querySelector(".mode-icon").addEventListener("click", () => {
    const mode = root.dataset.mode == "dark" ? "light" : "dark";
    localStorage.setItem("color", mode);
    setMode(mode);
});
