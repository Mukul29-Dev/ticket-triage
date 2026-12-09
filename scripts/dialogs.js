import { findElement, add } from "./dom.js";

export function renderTicketDetails(ticket) {
  const area = findElement("#content");
  area.replaceChildren();
  add(area, "small", "#" + ticket.id + " · " + ticket.status);
  add(area, "h2", ticket.title);
  add(area, "p", ticket.details);
  if (ticket.analysis) {
    add(
      area,
      "strong",
      ticket.analysis.priority +
        " priority · " +
        ticket.analysis.category,
    );
    add(area, "p", ticket.analysis.nextStep);
  }
  findElement("#status").textContent =
    ticket.status === "Open" ? "Resolve" : "Reopen";
}
export async function action(button, work) {
  const out = button.closest("dialog").querySelector("output");
  out.textContent = "";
  button.disabled = true;
  try {
    await work();
  } catch (e) {
    out.textContent = e.message;
  } finally {
    button.disabled = false;
  }
}
