/**
 * Kanban: a board of columns whose cards move by drag and drop, keyboard, or click-to-place.
 * Brought over from GraceSoft Skylight's board.
 *
 * <section data-component="kanban" aria-label="Website redesign">
 *   <ol data-kanban-columns role="list">
 *     <li data-kanban-column data-id="todo">
 *       <header>
 *         <h3 data-kanban-column-title>To do</h3>
 *         <span data-kanban-count>1</span>
 *         <button type="button" data-kanban-column-move="prev" aria-label="Move To do left">
 *         <button type="button" data-kanban-column-move="next" aria-label="Move To do right">
 *         <button type="button" data-kanban-column-remove aria-label="Delete To do">
 *       </header>
 *       <ul data-kanban-cards role="list" aria-label="Cards in To do">
 *         <li data-kanban-empty hidden>No cards yet.</li>
 *         <li data-kanban-card data-id="42" data-color="yellow" data-done>
 *           <button type="button" data-kanban-title>Write the brief</button>
 *           <button type="button" data-kanban-grip aria-label="Move Write the brief">
 *           <div data-kanban-meta>labels, due date, avatars</div>
 *         </li>
 *       </ul>
 *       <form data-kanban-add>…</form>
 *     </li>
 *     <li data-kanban-new><form data-kanban-add-column>…</form></li>
 *   </ol>
 *   <template data-kanban-card-template>…</template>
 *   <template data-kanban-column-template>…</template>
 * </section>
 *
 * Moving a card:
 *   Mouse     drag the card. Touch and pen: drag its grip, so swipes still scroll.
 *   Keyboard  Enter/Space on the grip picks up, arrows move, Enter/Space/Tab drops, Esc cancels.
 *   Click     the grip, then a column (end of the list) or a card (before it). WCAG 2.5.7.
 * Add forms work when their template exists; "{title}" and "{id}" in its attributes are filled in
 * and [data-kanban-title] / [data-kanban-column-title] gets the text. Without a template the form
 * submits normally (server-rendered boards). data-readonly turns moving off.
 *
 * Checklist progress: a thin bar along the top of a card.
 *   <progress data-kanban-progress value="3" max="5" aria-label="Checklist: 3 of 5 done"></progress>
 *   setProgress(card, done, total) adds, updates or (total 0) removes it.
 *   <button type="button" data-kanban-progress-toggle>Progress</button> shows and hides every bar:
 *   inside the board, or anywhere with aria-controls="<board id>". data-progress="off" on the
 *   board starts hidden.
 *
 * Events, all cancelable (preventDefault() undoes the change):
 *   facade:kanban-move { card, from, to, position }
 *   facade:kanban-add { card, column, title }
 *   facade:kanban-column-add { column, title }
 *   facade:kanban-column-move { column, position }
 *   facade:kanban-column-remove { column }
 *   facade:kanban-progress-toggle { visible }
 */
import { emit, uid } from "../core/utils.js";

/** Pixels the mouse travels before a press becomes a drag. */
const THRESHOLD = 5;
/** Auto-scroll: distance from an edge, and pixels per frame. */
const EDGE = 48;
const SPEED = 12;

const CARD = "[data-kanban-card]";
const COLUMN = "[data-kanban-column]";
const GRIP = "[data-kanban-grip]";
const PROGRESS = "progress[data-kanban-progress]";
const TOGGLE = "[data-kanban-progress-toggle]";

const find = (root, selector) => root.querySelector(selector);
const closest = (event, selector) => (event.target instanceof Element ? event.target.closest(selector) : null);

export class Kanban {
    root;
    status;
    drag = null;
    lifted = null;
    stop = new AbortController();

    constructor(root) {
        this.root = root;
        this.status = find(root, "[data-kanban-status]") ?? this.createStatus();

        root.addEventListener("pointerdown", (e) => this.onPointerDown(e));
        root.addEventListener("dragstart", (e) => e.preventDefault());
        root.addEventListener("keydown", (e) => this.onKeydown(e));
        root.addEventListener("click", (e) => this.onClick(e));
        root.addEventListener("submit", (e) => this.onSubmit(e));
        // On the document: a toggle may sit in a toolbar outside the board.
        document.addEventListener("click", (e) => this.onToggleClick(e), { signal: this.stop.signal });
        this.update();
    }

    columns() {
        return [...this.root.querySelectorAll(COLUMN)];
    }

    cards(column) {
        return [...column.querySelectorAll(CARD)];
    }

    /** Move a card to a 0-based position in a column. False when a listener cancelled it. */
    move(card, column, position = Infinity) {
        const from = this.placeOf(card);
        this.place(card, column, position);
        return this.commit(card, from);
    }

    /** Move a column one step: -1 before its neighbour, 1 after it. */
    moveColumn(column, step) {
        const position = this.columns().indexOf(column) + step;
        const neighbour = this.columns()[position];
        if (!neighbour || !emit(this.root, "kanban-column-move", { column, position })) return false;
        const focused = document.activeElement;
        if (step < 0) neighbour.before(column);
        else neighbour.after(column);
        this.update();
        if (focused instanceof HTMLElement && column.contains(focused)) {
            // The button just used is disabled at either end: hand focus to its partner.
            const target = focused.matches(":disabled")
                ? find(column, "[data-kanban-column-move]:not(:disabled)")
                : focused;
            target?.focus();
        }
        const total = this.columns().length;
        this.say(`${this.columnTitle(column)} column moved to position ${position + 1} of ${total}.`);
        return true;
    }

    /** Remove an empty column. */
    removeColumn(column) {
        if (this.cards(column).length || !emit(this.root, "kanban-column-remove", { column })) return false;
        const all = this.columns();
        const index = all.indexOf(column);
        const next = all[index + 1] ?? all[index - 1] ?? this.root;
        column.remove();
        this.update();
        find(next, "button:not(:disabled, [hidden]), input")?.focus();
        this.say(`${this.columnTitle(column)} column deleted.`);
        return true;
    }

    /** Are the cards' checklist bars on show? */
    get progressVisible() {
        return this.root.dataset.progress !== "off";
    }

    /** Show or hide every card's checklist bar. False when a listener cancelled it. */
    toggleProgress(visible = !this.progressVisible) {
        if (visible === this.progressVisible) return true;
        if (!emit(this.root, "kanban-progress-toggle", { visible })) return false;
        this.root.dataset.progress = visible ? "on" : "off";
        this.update();
        return true;
    }

    /** Set a card's checklist bar; a total of 0 removes it. */
    setProgress(card, done, total) {
        let bar = card.querySelector(PROGRESS);
        if (total <= 0) {
            bar?.remove();
            return;
        }
        if (!bar) {
            bar = document.createElement("progress");
            bar.dataset.kanbanProgress = "";
            card.prepend(bar);
        }
        const count = Math.min(Math.max(done, 0), total);
        bar.max = total;
        bar.value = count;
        bar.setAttribute("aria-label", `Checklist: ${count} of ${total} done`);
        this.markComplete(bar);
    }

    /** Re-read the board: counts, empty messages, progress bars and which column buttons apply. */
    update() {
        this.root.querySelectorAll(PROGRESS).forEach((bar) => this.markComplete(bar));
        this.toggles().forEach((t) => t.setAttribute("aria-pressed", String(this.progressVisible)));
        const columns = this.columns();
        columns.forEach((column, i) => {
            const total = this.cards(column).length;
            const count = find(column, "[data-kanban-count]");
            if (count) count.textContent = String(total);
            const empty = find(column, "[data-kanban-empty]");
            if (empty) empty.hidden = total > 0;
            const remove = find(column, "[data-kanban-column-remove]");
            if (remove) remove.hidden = total > 0;
            column.querySelectorAll("[data-kanban-column-move]").forEach((button) => {
                button.disabled = i === (button.dataset.kanbanColumnMove === "prev" ? 0 : columns.length - 1);
            });
        });
    }

    destroy() {
        this.stop.abort();
        this.endDrag(false);
        this.lifted?.stop.abort();
        this.lifted = null;
    }

    // ── Checklist progress ────────────────────────────────────────────

    isToggle(button) {
        return this.root.contains(button) || (this.root.id !== "" && button.getAttribute("aria-controls") === this.root.id);
    }

    toggles() {
        return [...document.querySelectorAll(TOGGLE)].filter((b) => this.isToggle(b));
    }

    onToggleClick(event) {
        const button = closest(event, TOGGLE);
        if (button && this.isToggle(button)) this.toggleProgress();
    }

    /** CSS can't compare value with max, so a finished checklist is marked here. */
    markComplete(bar) {
        bar.toggleAttribute("data-complete", bar.hasAttribute("value") && bar.value >= bar.max);
    }

    // ── Moving ────────────────────────────────────────────────────────

    placeOf(card) {
        const column = card.closest(COLUMN);
        return { column, index: this.cards(column).indexOf(card) };
    }

    place(card, column, index) {
        const list = find(column, "[data-kanban-cards]");
        if (!list) return;
        const focused = document.activeElement;
        const before = this.cards(column).filter((c) => c !== card)[index];
        if (before) before.before(card);
        else list.append(card);
        // Moving a node drops its focus.
        if (focused instanceof HTMLElement && card.contains(focused)) {
            focused.focus({ preventScroll: true });
            card.scrollIntoView({ block: "nearest", inline: "nearest" });
        }
    }

    /** Report a move already made in the DOM; undo it when a listener cancels. */
    commit(card, from) {
        const to = this.placeOf(card);
        if (to.column === from.column && to.index === from.index) return true;
        const detail = { card, from: from.column, to: to.column, position: to.index };
        const ok = emit(this.root, "kanban-move", detail);
        if (!ok) this.place(card, from.column, from.index);
        this.update();
        this.say(
            ok
                ? `${this.describe(card)} Dropped.`
                : `${this.cardTitle(card)} can't move there. It is back in ${this.columnTitle(from.column)}.`,
        );
        return ok;
    }

    // ── Pick up, then arrow keys or a click ───────────────────────────

    lift(card) {
        const stop = new AbortController();
        this.lifted = { card, from: this.placeOf(card), stop };
        this.root.dataset.lifted = "";
        card.dataset.lifted = "";
        find(card, GRIP)?.setAttribute("aria-pressed", "true");
        document.addEventListener("click", (e) => this.onLiftedClick(e), {
            capture: true,
            signal: stop.signal,
        });
        this.say(
            `${this.cardTitle(card)} picked up. Use the arrow keys, or choose a column. Enter drops it, Escape cancels.`,
        );
    }

    drop(keep) {
        if (!this.lifted) return;
        const { card, from, stop } = this.lifted;
        stop.abort();
        this.lifted = null;
        delete this.root.dataset.lifted;
        delete card.dataset.lifted;
        find(card, GRIP)?.removeAttribute("aria-pressed");
        if (!card.isConnected) return;
        if (!keep) this.place(card, from.column, from.index);
        const to = this.placeOf(card);
        if (to.column === from.column && to.index === from.index)
            this.say(`${this.cardTitle(card)} left where it was.`);
        else this.commit(card, from);
        this.update();
    }

    onLiftedClick(event) {
        const card = this.lifted.card;
        const target = event.target instanceof Node ? event.target : null;
        if (find(card, GRIP)?.contains(target)) return; // onClick drops it
        const column = closest(event, COLUMN);
        if (!column || !this.root.contains(column)) {
            this.drop(false);
            return;
        }
        event.preventDefault();
        event.stopPropagation();
        const over = closest(event, CARD);
        if (over !== card) {
            const others = this.cards(column).filter((c) => c !== card);
            this.place(card, column, over ? others.indexOf(over) : others.length);
        }
        this.drop(true);
    }

    onClick(event) {
        const grip = closest(event, GRIP);
        const card = grip?.closest(CARD);
        if (card) {
            if (this.lifted) this.drop(true);
            else if (this.canMove()) this.lift(card);
            return;
        }
        const button = closest(event, "[data-kanban-column-move], [data-kanban-column-remove]");
        const column = button?.closest(COLUMN);
        if (!button || !column) return;
        if (button.hasAttribute("data-kanban-column-remove")) this.removeColumn(column);
        else this.moveColumn(column, button.dataset.kanbanColumnMove === "prev" ? -1 : 1);
    }

    onKeydown(event) {
        if (!this.lifted) return;
        const { card } = this.lifted;
        if (!card.isConnected) {
            this.drop(false); // re-rendered away
            return;
        }
        const { column, index } = this.placeOf(card);
        const rtl = getComputedStyle(this.root).direction === "rtl";
        const columns = this.columns();
        const at = columns.indexOf(column);
        let to = null;

        switch (event.key) {
            case "ArrowUp":
                to = { column, index: Math.max(0, index - 1) };
                break;
            case "ArrowDown":
                to = { column, index: index + 1 };
                break;
            case "ArrowLeft":
            case "ArrowRight": {
                const next = columns[at + ((event.key === "ArrowRight") !== rtl ? 1 : -1)];
                to = next ? { column: next, index } : { column, index };
                break;
            }
            case "Escape":
                this.drop(false);
                break;
            case "Tab":
                this.drop(true);
                return;
            default:
                return;
        }
        event.preventDefault();
        event.stopPropagation();
        if (!to) return;
        this.place(card, to.column, to.index);
        this.update();
        this.say(this.describe(card));
    }

    // ── Drag and drop ─────────────────────────────────────────────────

    canMove() {
        return !this.root.hasAttribute("data-readonly");
    }

    onPointerDown(event) {
        const card = closest(event, CARD);
        if (!card || this.drag || this.lifted || !this.canMove()) return;
        if (event.button !== 0 || !event.isPrimary) return;
        if (event.pointerType !== "mouse" && !closest(event, GRIP)) return;
        if (closest(event, "input, textarea, select, [contenteditable]")) return;

        const stop = new AbortController();
        const { signal } = stop;
        const { clientX: x, clientY: y } = event;
        this.drag = { card, startX: x, startY: y, x, y, ghost: null, marker: null, stop };
        window.addEventListener("pointermove", (e) => this.onPointerMove(e), { signal });
        window.addEventListener("pointerup", () => this.endDrag(true), { signal });
        window.addEventListener("pointercancel", () => this.endDrag(false), { signal });
        window.addEventListener(
            "keydown",
            (e) => {
                if (e.key !== "Escape") return;
                e.preventDefault();
                this.endDrag(false);
            },
            { signal, capture: true },
        );
    }

    onPointerMove(event) {
        const drag = this.drag;
        if (!drag || !event.isPrimary) return;
        drag.x = event.clientX;
        drag.y = event.clientY;
        if (drag.ghost) return; // the frame loop follows the pointer
        if (Math.hypot(drag.x - drag.startX, drag.y - drag.startY) < THRESHOLD) return;

        const { card } = drag;
        const rect = card.getBoundingClientRect();
        const ghost = card.cloneNode(true);
        ghost.removeAttribute("id");
        ghost.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
        ghost.dataset.kanbanGhost = "";
        ghost.setAttribute("aria-hidden", "true");
        ghost.inert = true;
        // CSSOM, not style="": allowed by a strict CSP.
        ghost.style.top = `${rect.top}px`;
        ghost.style.left = `${rect.left}px`;
        ghost.style.width = `${rect.width}px`;
        const marker = document.createElement("li");
        marker.dataset.kanbanMarker = "";
        marker.setAttribute("aria-hidden", "true");
        marker.style.height = `${rect.height}px`;

        drag.ghost = ghost;
        drag.marker = marker;
        card.after(marker);
        card.dataset.dragging = "";
        this.root.dataset.dragging = "";
        this.root.append(ghost);
        this.follow();
    }

    /** Once per frame while dragging: move the ghost, scroll near an edge, find the drop slot. */
    follow() {
        const drag = this.drag;
        if (!drag?.ghost || !drag.marker) return;
        const { x, y, ghost, marker, card } = drag;
        ghost.style.transform = `translate(${x - drag.startX}px, ${y - drag.startY}px)`;

        const step = (at, start, end) => (at < start + EDGE ? -SPEED : at > end - EDGE ? SPEED : 0);
        const scroller = find(this.root, "[data-kanban-columns]");
        const box = scroller?.getBoundingClientRect();
        if (scroller && box)
            scroller.scrollBy({
                left: step(x, Math.max(0, box.left), Math.min(innerWidth, box.right)),
                behavior: "instant",
            });
        window.scrollBy({ top: step(y, 0, innerHeight), behavior: "instant" });

        const column = document.elementFromPoint(x, y)?.closest(COLUMN);
        if (column && this.root.contains(column)) {
            const before = this.cards(column).find((c) => {
                const r = c.getBoundingClientRect();
                return c !== card && r.top + r.height / 2 > y;
            });
            if (before) {
                if (before.previousElementSibling !== marker) before.before(marker);
            } else {
                const list = find(column, "[data-kanban-cards]");
                if (list && list.lastElementChild !== marker) list.append(marker);
            }
        }
        requestAnimationFrame(() => this.follow());
    }

    endDrag(keep) {
        const drag = this.drag;
        if (!drag) return;
        this.drag = null;
        drag.stop.abort();
        const { card, ghost, marker } = drag;
        if (!ghost || !marker) return; // a click, not a drag

        // The release also fires a click: don't open the card.
        const swallow = new AbortController();
        window.addEventListener(
            "click",
            (e) => {
                e.preventDefault();
                e.stopPropagation();
            },
            { capture: true, signal: swallow.signal },
        );
        setTimeout(() => swallow.abort());

        const column = marker.closest(COLUMN);
        const following = Node.DOCUMENT_POSITION_FOLLOWING;
        const index = column
            ? this.cards(column).filter((c) => c !== card && c.compareDocumentPosition(marker) & following).length
            : 0;
        ghost.remove();
        marker.remove();
        delete card.dataset.dragging;
        delete this.root.dataset.dragging;
        if (keep && column && card.isConnected) this.move(card, column, index);
    }

    // ── Adding ────────────────────────────────────────────────────────

    onSubmit(event) {
        const form = event.target;
        if (!(form instanceof HTMLFormElement)) return;
        const isCard = form.matches("[data-kanban-add]");
        if (!isCard && !form.matches("[data-kanban-add-column]")) return;
        const template = this.root.querySelector(
            isCard ? "[data-kanban-card-template]" : "[data-kanban-column-template]",
        );
        if (!template) return;
        event.preventDefault();

        const input = form.querySelector("input, textarea");
        const title = input?.value.trim() ?? "";
        if (!input || !title) {
            input?.focus();
            return;
        }
        const added = this.fill(template, title);
        if (!added) return;
        if (isCard) {
            const column = form.closest(COLUMN);
            const list = column && find(column, "[data-kanban-cards]");
            if (!list || !emit(this.root, "kanban-add", { card: added, column, title })) return;
            list.append(added);
            this.say(`${title} added to ${this.columnTitle(column)}.`);
        } else {
            if (!emit(this.root, "kanban-column-add", { column: added, title })) return;
            const last = this.columns().at(-1);
            if (last) last.after(added);
            else find(this.root, "[data-kanban-columns]")?.prepend(added);
            this.say(`${title} column added.`);
        }
        input.value = "";
        this.update();
    }

    fill(template, title) {
        const copy = template.content.firstElementChild?.cloneNode(true);
        if (!(copy instanceof HTMLElement)) return null;
        const id = uid("kanban");
        for (const el of [copy, ...copy.querySelectorAll("*")])
            for (const attr of [...el.attributes])
                attr.value = attr.value.replaceAll("{title}", title).replaceAll("{id}", id);
        const slot = find(copy, "[data-kanban-column-title], [data-kanban-title]");
        if (slot) slot.textContent = title;
        return copy;
    }

    // ── Words ─────────────────────────────────────────────────────────

    cardTitle(card) {
        return find(card, "[data-kanban-title]")?.textContent?.trim() || "Card";
    }

    columnTitle(column) {
        return find(column, "[data-kanban-column-title]")?.textContent?.trim() || "Column";
    }

    describe(card) {
        const { column, index } = this.placeOf(card);
        const total = this.cards(column).length;
        return `${this.cardTitle(card)}: ${this.columnTitle(column)}, position ${index + 1} of ${total}.`;
    }

    createStatus() {
        const status = document.createElement("p");
        status.dataset.kanbanStatus = "";
        status.setAttribute("role", "status");
        this.root.append(status);
        return status;
    }

    say(message) {
        this.status.textContent = message;
    }
}

export default (el) => new Kanban(el);
