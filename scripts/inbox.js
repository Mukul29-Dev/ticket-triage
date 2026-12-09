import { findElement, add } from "./dom.js";

const ranks = ["Urgent", "High", "Normal", "Low"];

export function renderSummary(tickets) {
  const open = tickets.filter((ticket) => ticket.status === "Open");
  findElement(".stats").replaceChildren();
  for (const [label, value, color] of [
    ["Open tickets", open.length, "#84b8ff"],
    [
      "Awaiting triage",
      open.filter((ticket) => !ticket.analysis).length,
      "#f4bf70",
    ],
    [
      "High or urgent",
      open.filter((ticket) =>
        ranks.slice(0, 2).includes(ticket.analysis?.priority),
      ).length,
      "#ff927e",
    ],
    ["Resolved", tickets.length - open.length, "#7fdbc1"],
  ]) {
    const stat = add(findElement(".stats"), "div", label);
    stat.className = "stat";
    stat.style.setProperty("--tone", color);
    add(stat, "strong", String(value));
  }
}

export function renderFilters(filter, selectFilter) {
  findElement(".tabs").replaceChildren();
  for (const name of ["All tickets", "Open", "Resolved"]) {
    const button = add(findElement(".tabs"), "button", name);
    button.setAttribute("aria-pressed", name === filter);
    button.onclick = () => {
      selectFilter(name);
    };
  }
}

export function renderTicketTable(tickets, filter, openTicket) {
  const query = findElement("[type=search]").value.trim().toLowerCase();
  const rows = tickets.filter(
    (ticket) =>
      (filter === "All tickets" || filter === ticket.status) &&
      [ticket.id, ticket.title, ticket.details, ticket.analysis?.category]
        .join(" ")
        .toLowerCase()
        .includes(query),
  );
  const rank = (ticket) =>
    ticket.analysis ? ranks.indexOf(ticket.analysis.priority) : 4;
  rows.sort(
    (a, b) =>
      Number(a.status === "Resolved") - Number(b.status === "Resolved") ||
      rank(a) - rank(b) ||
      b.id - a.id,
  );
  findElement("tbody").replaceChildren();
  for (const ticket of rows) {
    const row = add(findElement("tbody"), "tr", "");
    add(row, "td", "#" + ticket.id);
    const button = add(add(row, "td", ""), "button", ticket.title);
    button.className = "subject";
    button.onclick = () => openTicket(ticket.id);
    add(row, "td", ticket.analysis?.priority || "Untriaged");
    add(add(row, "td", ""), "span", ticket.status);
  }
  findElement(".empty").hidden = rows.length > 0;
  findElement(".empty").replaceChildren();
  if (!rows.length) {
    add(
      findElement(".empty"),
      "b",
      tickets.length ? "No matching tickets" : "Your queue is clear",
    );
    add(
      findElement(".empty"),
      "p",
      tickets.length
        ? "Change your search or status filter."
        : "Create a ticket to start triaging support requests.",
    );
  }
  findElement("#count").textContent =
    rows.length + " of " + tickets.length + " tickets";
}
