import { findElement } from "./dom.js";
import { requestJson } from "./api.js";
import { renderSummary, renderFilters, renderTicketTable } from "./inbox.js";
import { action, renderTicketDetails } from "./dialogs.js";

function openTicket(id) {
  selectedTicketId = id;
  renderTicketDetails(tickets.find(ticket => ticket.id === id));
  findElement("#detail output").textContent = "";
  findElement("#detail").showModal();
}

for (const button of document.querySelectorAll("[data-close-dialog]")) {
  button.onclick = () => button.closest("dialog").close();
}
let tickets = [],
  filter = "All tickets",
  selectedTicketId;
async function loadTickets() {
  tickets = (await requestJson("/tickets")).map((ticket) => ({
    ...ticket,
    analysis: JSON.parse(ticket.analysis),
  }));
  renderInbox();
}
let processing = false;
function renderInbox() {
  findElement("#triage").disabled =
    processing ||
    !tickets.some(
      (ticket) => ticket.status === "Open" && !ticket.analysis,
    );
  renderSummary(tickets);
  renderFilters(filter, (name) => {
    filter = name;
    renderInbox();
  });
  renderTicketTable(tickets, filter, openTicket);
}
findElement("#new").onclick = () => findElement("#create").showModal();
findElement("form").onsubmit = (e) => {
  e.preventDefault();
  const form = e.target;
  action(e.submitter, async () => {
    await requestJson("/tickets", Object.fromEntries(new FormData(form)));
    form.reset();
    findElement("#create").close();
    filter = "All tickets";
    findElement("[type=search]").value = "";
    await loadTickets();
  });
};
findElement("#triage").onclick = async () => {
  const button = findElement("#triage");
  processing = true;
  button.disabled = true;
  const error = findElement("#queue-error");
  error.textContent = "";
  try {
    const warning = await requestJson("/ai-status");
    if (warning) throw Error(warning);
    await loadTickets();
    const pending = tickets.filter(
      (ticket) => ticket.status === "Open" && !ticket.analysis,
    );
    for (const [index, ticket] of pending.entries()) {
      button.textContent =
        "Triaging " + (index + 1) + " of " + pending.length + "…";
      await requestJson("/tickets/" + ticket.id + "/triage", {});
      await loadTickets();
    }
  } catch (e) {
    error.textContent = "Queue paused. " + e.message;
  } finally {
    processing = false;
    button.textContent = "Triage queue";
    renderInbox();
  }
};
findElement("#status").onclick = (e) =>
  action(e.target, async () => {
    await requestJson("/tickets/" + selectedTicketId + "/status", {
      status: e.target.textContent === "Resolve" ? "Resolved" : "Open",
    });
    await loadTickets();
    renderTicketDetails(tickets.find(ticket => ticket.id === selectedTicketId));
  });
findElement("[type=search]").oninput = renderInbox;
loadTickets().catch(
  (e) => (findElement("#queue-error").textContent = e.message),
);
async function checkAI() {
  try {
    findElement("#ai-health").textContent =
      await requestJson("/ai-status");
  } catch {
    findElement("#ai-health").textContent =
      "Could not check AI availability.";
  }
}
checkAI();
setInterval(checkAI, 30000);
