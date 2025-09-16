/*
 Simple client-side nav:
 - fetches pages,
 - parses with DOMParser (no regex),
 - replaces current #main-content with fetched #main-content (or body),
 - uses event delegation for .nav clicks,
 - updates history and supports Back/Forward.
*/
async function loadPage(page, push = true) {
    try {
        const resp = await fetch(page, { cache: "no-store" });
        if (!resp.ok) throw new Error(`Failed to load ${page}: ${resp.status}`);
        const text = await resp.text();
        const doc = new DOMParser().parseFromString(text, "text/html");

        // Prefer the fetched page's #main-content; fall back to body
        const newMain = doc.getElementById("main-content");
        const content = newMain ? newMain.innerHTML : doc.body.innerHTML;

        const main = document.getElementById("main-content");
        if (!main) throw new Error("#main-content not found in current page");
        main.innerHTML = content;

        // update active nav link
        setActiveLink(page);

        if (push) history.pushState({ page }, "", page);
    } catch (err) {
        console.error("loadPage error:", err);
    }
}

function setActiveLink(page) {
    document.querySelectorAll("a.nav").forEach(a => {
        const href = a.getAttribute("href");
        a.classList.toggle("active", href === page || (href === "Home.html" && page === ""));
    });
}

// delegate clicks on links with class="nav"
document.addEventListener("click", (e) => {
    const a = e.target.closest("a.nav");
    if (!a) return;
    const href = a.getAttribute("href");
    if (!href) return;
    e.preventDefault();
    loadPage(href);
});

// handle Back/Forward
window.addEventListener("popstate", (e) => {
    const page = location.pathname.split("/").pop() || "Home.html";
    loadPage(page, false);
});

// set active link on initial load
document.addEventListener("DOMContentLoaded", () => {
    const current = location.pathname.split("/").pop() || "Home.html";
    setActiveLink(current);
});