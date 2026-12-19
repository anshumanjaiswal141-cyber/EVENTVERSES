const KEY = { events: "ev_events_v1", users: "ev_users_v1", regs: "ev_regs_v1", current: "ev_current_v1" };
const $ = id => document.getElementById(id);
const after = n => { let d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10) };
const starter = [
    { id: "e1", title: "Future Tech Summit", category: "Technology", date: after(12), venue: "Innovation Hall", seats: 120, description: "Meet curious minds, explore emerging technology, and hear fresh ideas from student innovators.", image: "" },
    { id: "e2", title: "Campus Soundwave", category: "Music", date: after(19), venue: "Open Air Stage", seats: 180, description: "An evening of live performances, campus bands, and good energy.", image: "" },
    { id: "e3", title: "Design Thinking Lab", category: "Workshop", date: after(25), venue: "Design Studio", seats: 45, description: "Turn everyday problems into useful ideas in this hands-on workshop.", image: "" },
    { id: "e4", title: "Inter-College Sports Day", category: "Sports", date: after(32), venue: "Main Sports Ground", seats: 200, description: "Team up, compete fairly, and celebrate campus sports.", image: "" },
    { id: "e5", title: "Culture Connect", category: "Cultural", date: after(40), venue: "Central Auditorium", seats: 150, description: "Celebrate music, dance, art, and campus culture.", image: "" }
];
function load(k, f) { try { return JSON.parse(localStorage.getItem(k)) ?? f } catch { return f } }
let events = load(KEY.events, starter), users = load(KEY.users, []), regs = load(KEY.regs, []), user = load(KEY.current, null), authMode = "login";
const save = () => { localStorage.setItem(KEY.events, JSON.stringify(events)); localStorage.setItem(KEY.users, JSON.stringify(users)); localStorage.setItem(KEY.regs, JSON.stringify(regs)); localStorage.setItem(KEY.current, JSON.stringify(user)) };
const safe = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const dateText = d => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const count = id => regs.filter(r => r.eventId === id).length;
const left = e => Math.max(0, Number(e.seats) - count(e.id));
function toast(msg) { $("toast").textContent = msg; $("toast").classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => $("toast").classList.remove("show"), 2400) }
function icon(c) { return ({ Technology: "⌘", Music: "♫", Workshop: "✳", Sports: "↗", Cultural: "✺" })[c] || "✦" }
function renderEvents() {
    let q = $("search").value.toLowerCase(), cat = $("category").value;
    let list = events.filter(e => (cat === "All" || e.category === cat) && (`${e.title} ${e.venue} ${e.description}`.toLowerCase().includes(q))).sort((a, b) => a.date.localeCompare(b.date));
    $("eventCount").textContent = list.length + " events";
    $("eventsGrid").innerHTML = list.map(e => `<article class="event-card" data-event="${safe(e.id)}"><div class="cover">${e.image ? `<img src="${safe(e.image)}" alt="${safe(e.title)}" onerror="this.remove()">` : icon(e.category)}<span class="tag">${safe(e.category)}</span></div><div class="event-copy"><small>${dateText(e.date).toUpperCase()}</small><h3>${safe(e.title)}</h3><p>${safe(e.description)}</p><div class="meta"><span>⌖ ${safe(e.venue)}</span><span>${left(e)} seats left</span></div></div></article>`).join("");
    $("noEvents").classList.toggle("hidden", list.length > 0);
}
function page(name) {
    if (name === "tickets" && !user) { openAuth("login"); return }
    if (name === "admin" && user?.role !== "admin") { toast("Admin login required."); openAuth("login"); return }
    document.querySelectorAll(".page").forEach(x => x.classList.remove("active")); $("page-" + name).classList.add("active");
    document.querySelectorAll(".nav").forEach(x => x.classList.toggle("active", x.dataset.page === name));
    if (name === "tickets") renderTickets(); if (name === "admin") renderAdmin(); window.scrollTo({ top: 0, behavior: "smooth" });
}
function header() {
    let yes = !!user; $("greeting").textContent = yes ? "Hi, " + user.name.split(" ")[0] : "";
    $("loginBtn").classList.toggle("hidden", yes); $("signupBtn").classList.toggle("hidden", yes); $("logoutBtn").classList.toggle("hidden", !yes);
    document.querySelectorAll(".admin-only").forEach(x => x.classList.toggle("hidden", user?.role !== "admin"));
    if (user?.role !== "admin" && $("page-admin").classList.contains("active")) page("home");
}
function openAuth(mode) { authMode = mode; let sign = mode === "signup"; $("authTitle").textContent = sign ? "Join the community." : "Good to see you."; $("authInfo").textContent = sign ? "Create an account to save your event passes." : "Log in to reserve your place."; $("nameWrap").classList.toggle("hidden", !sign); $("name").required = sign; $("authSubmit").textContent = sign ? "Create account" : "Log in"; $("switchText").textContent = sign ? "Already have an account?" : "New to EVENTVERSE?"; $("switchMode").textContent = sign ? "Log in" : "Create an account"; $("authModal").classList.remove("hidden") }
function authSubmit(ev) {
    ev.preventDefault(); let email = $("email").value.trim().toLowerCase(), password = $("password").value;
    if (authMode === "signup") {
        let name = $("name").value.trim(); if (name.length < 2) return toast("Enter your name.");
        if (users.some(u => u.email === email) || email === "admin@eventverse.demo") return toast("This email is already registered.");
        let u = { id: "u" + Date.now(), name, email, password, role: "participant" }; users.push(u); user = { id: u.id, name, email, role: u.role };
    } else if (email === "admin@eventverse.demo" && password === "Admin123!") { user = { id: "admin", name: "Event Admin", email, role: "admin" } }
    else { let u = users.find(x => x.email === email && x.password === password); if (!u) return toast("Incorrect email or password."); user = { id: u.id, name: u.name, email: u.email, role: u.role } }
    save(); $("authModal").classList.add("hidden"); $("authForm").reset(); header(); toast("Welcome to EVENTVERSE!"); if (user.role === "admin") page("admin");
}
function openEvent(id) {
    let e = events.find(x => x.id === id); if (!e) return;
    $("eventDetails").innerHTML = `<div class="detail-cover">${e.image ? `<img src="${safe(e.image)}" alt="${safe(e.title)}">` : icon(e.category)}</div><div class="detail-body"><small>${safe(e.category)} · ${dateText(e.date)}</small><h2>${safe(e.title)}</h2><p>${safe(e.description)}</p><div class="detail-meta">⌖ ${safe(e.venue)}　·　${left(e)} seats available</div><button id="registerBtn" class="btn primary" style="width:100%" ${left(e) === 0 ? "disabled" : ""}>${left(e) === 0 ? "Fully booked" : "Register for free"}</button></div>`;
    $("eventModal").classList.remove("hidden"); $("registerBtn").addEventListener("click", () => register(id));
}
function register(id) {
    if (!user) { $("eventModal").classList.add("hidden"); openAuth("login"); toast("Log in to register."); return }
    let e = events.find(x => x.id === id); if (!e || left(e) <= 0) return toast("Event is fully booked.");
    if (regs.some(r => r.eventId === id && r.userId === user.id)) return toast("You already registered for this event.");
    let t = { id: "TKT-" + Math.random().toString(36).slice(2, 8).toUpperCase(), eventId: id, userId: user.id, name: user.name };
    regs.push(t); save(); $("eventModal").classList.add("hidden"); renderEvents(); showTicket(t); toast("Registration successful!");
}
function renderTickets() {
    let mine = regs.filter(r => r.userId === user?.id);
    $("ticketsList").innerHTML = mine.length ? mine.map(t => { let e = events.find(x => x.id === t.eventId); return e ? `<article class="ticket-card"><div><small>${dateText(e.date)}</small><h3>${safe(e.title)}</h3><p>${safe(e.venue)} · ${safe(t.id)}</p></div><button class="btn primary" data-ticket="${safe(t.id)}">View QR pass</button></article>` : "" }).join("") : `<p class="empty">No tickets yet. Discover events and register to get your first pass.</p>`;
}
function showTicket(t) {
    let e = events.find(x => x.id === t.eventId); if (!e) return;
    $("ticketInfo").innerHTML = `<b>${safe(e.title)}</b><br>${dateText(e.date)} · ${safe(e.venue)}<br>Attendee: ${safe(t.name)}`;
    $("ticketCode").textContent = t.id; $("qr").innerHTML = ""; $("ticketModal").classList.remove("hidden");
    if (window.QRCode) new QRCode($("qr"), { text: JSON.stringify({ ticketId: t.id, eventId: e.id, userId: t.userId }), width: 132, height: 132 });
    else $("qr").textContent = "QR service unavailable. Connect to the internet and reload.";
}
function renderAdmin() {
    $("statEvents").textContent = events.length; $("statRegs").textContent = regs.length; $("statPeople").textContent = new Set(regs.map(r => r.userId)).size;
    $("adminEvents").innerHTML = events.map(e => `<div class="admin-item"><div><b>${safe(e.title)}</b><small>${dateText(e.date)} · ${count(e.id)}/${e.seats} registered</small></div><div><button class="mini" data-edit="${safe(e.id)}">Edit</button> <button class="mini delete" data-delete="${safe(e.id)}">Delete</button></div></div>`).join("") || "<p>No events yet.</p>";
}
function resetForm() { $("eventForm").reset(); $("editId").value = ""; $("formTitle").textContent = "Create an event"; $("cancelEdit").classList.add("hidden") }
$("eventForm").addEventListener("submit", ev => {
    ev.preventDefault(); let id = $("editId").value, details = { title: $("title").value.trim(), category: $("eventCategory").value, date: $("date").value, venue: $("venue").value.trim(), seats: Number($("seats").value), description: $("description").value.trim(), image: $("image").value.trim() };
    if (details.date < after(0)) return toast("Choose today or a future date.");
    if (id && details.seats < count(id)) return toast("Seat limit is below registrations.");
    if (id) { events = events.map(e => e.id === id ? { ...e, ...details } : e); toast("Event updated.") } else { events.push({ id: "e" + Date.now(), ...details }); toast("Event published.") }
    save(); resetForm(); renderAdmin(); renderEvents();
});
function editEvent(id) { let e = events.find(x => x.id === id); if (!e) return; $("editId").value = id; $("title").value = e.title; $("eventCategory").value = e.category; $("date").value = e.date; $("venue").value = e.venue; $("seats").value = e.seats; $("description").value = e.description; $("image").value = e.image || ""; $("formTitle").textContent = "Edit event"; $("cancelEdit").classList.remove("hidden"); $("eventForm").scrollIntoView({ behavior: "smooth" }) }
document.addEventListener("click", ev => {
    let p = ev.target.closest("[data-page]"); if (p) { ev.preventDefault(); page(p.dataset.page) }
    let c = ev.target.closest("[data-event]"); if (c) openEvent(c.dataset.event);
    let t = ev.target.closest("[data-ticket]"); if (t) { let ticket = regs.find(x => x.id === t.dataset.ticket); if (ticket) showTicket(ticket) }
    let edit = ev.target.closest("[data-edit]"); if (edit) editEvent(edit.dataset.edit);
    let del = ev.target.closest("[data-delete]"); if (del) { let e = events.find(x => x.id === del.dataset.delete); if (e && confirm("Delete " + e.title + " and its registrations?")) { events = events.filter(x => x.id !== e.id); regs = regs.filter(x => x.eventId !== e.id); save(); renderAdmin(); renderEvents(); toast("Event deleted.") } }
    if (ev.target.dataset.close === "auth") $("authModal").classList.add("hidden");
    if (ev.target.dataset.close === "event") $("eventModal").classList.add("hidden");
    if (ev.target.dataset.close === "ticket" || ev.target.id === "ticketDone") $("ticketModal").classList.add("hidden");
});
$("loginBtn").onclick = () => openAuth("login"); $("signupBtn").onclick = () => openAuth("signup"); $("logoutBtn").onclick = () => { user = null; save(); header(); page("home"); toast("Logged out.") };
$("authForm").addEventListener("submit", authSubmit); $("switchMode").onclick = () => openAuth(authMode === "login" ? "signup" : "login");
$("search").oninput = renderEvents; $("category").onchange = renderEvents; $("cancelEdit").onclick = resetForm;
$("year").textContent = new Date().getFullYear(); header(); renderEvents();
