const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const vm = require("node:vm");

// Use the actual search handlers, with deterministic timers and no external requests.
class Element {
  constructor() {
    this.children = [];
    this.attrs = {};
    this.events = {};
    this.className = "";
    const classes = new Set();
    this.classList = {
      contains: key => classes.has(key) || this.className.split(" ").includes(key),
      add: key => classes.add(key),
      remove: key => classes.delete(key),
      toggle: (key, on) => on ? classes.add(key) : classes.delete(key)
    };
  }
  append(...items) { this.children.push(...items); }
  appendChild(item) { this.append(...(item.fragment ? item.children : [item])); }
  replaceChildren(...items) { this.children = items; }
  querySelectorAll(className) { return this.children.filter(n => n.classList.contains(className.slice(1))); }
  addEventListener(name, fn) { this.events[name] = fn; }
  setAttribute(name, val) { this.attrs[name] = val; }
  removeAttribute(name) { delete this.attrs[name]; }
  scrollIntoView() {}
  remove() {}
}
const timers = new Map(), visits = [], submits = [];
const state = {
  isAdmin: true, suggestionRequest: 0,
  tiles: [
    {label: "Das Portal", url: "https://www.example.org/private-path", icon_url: "images/link.svg"},
    {label: "Portal defekt", url: "javascript:alert(1)"}
  ]
};
const input = new Element(), list = new Element(), head = new Element();
const window = {
  location: {assign: url => visits.push(url)},
  setTimeout: (callback, delay) => { timers.set(callback, delay); return callback; },
  clearTimeout: id => timers.delete(id)
};
const context = vm.createContext({
  URL, state, window,
  elements: {
    searchInput: input, searchSuggestions: list, searchWrapper: new Element(), favoriteSearch: new Element(),
    searchForm: {requestSubmit: () => submits.push(input.value)}
  },
  document: {
    head, createElement: () => new Element(),
    createDocumentFragment: () => Object.assign(new Element(), {fragment: true})
  }
});
const source = readFileSync("app.js", "utf8");
vm.runInContext("let suggestionTimer;\n" +
  source.slice(source.indexOf("function safeHttpUrl("), source.indexOf("function inferCategory(")) +
  source.slice(source.indexOf("function hideSuggestions("), source.indexOf("function bindEvents(")), context);
function type(value) { input.value = value; context.handleSearchInput(); }
function press(key) {
  const event = {key, preventDefault() { this.prevented = true; }};
  context.handleSearchKeys(event);
  return Boolean(event.prevented);
}
function googleResponse(query) {
  const [send] = [...timers.keys()];
  timers.delete(send);
  send();
  const url = new URL(head.children.at(-1).src);
  assert.equal(url.searchParams.get("q"), query);
  return window[url.searchParams.get("callback")];
}

type("PoRTal");
assert.equal(list.children.length, 1);
assert.equal(list.children[0].children[2].textContent, "example.org");
assert(!press("Enter")); // No selection: retain normal web search.
const respond = googleResponse("PoRTal");
press("ArrowDown");
respond(["PoRTal", ["portal online"]]);
assert.equal(list.children.length, 2);
assert.equal(list.children[0].attrs["aria-selected"], "true");
assert(press("Enter"));
assert.deepEqual(visits, [state.tiles[0].url]);
assert.equal(list.children.length, 0);

type("examp");
const stale = googleResponse("examp");
type("@example");
stale(["examp", ["old result"]]);
assert.equal(list.children.length, 1);
assert.equal(timers.size, 0);
let prevented = false;
context.handleSearchSubmit({preventDefault: () => { prevented = true; }});
assert(prevented);
assert.equal(visits.length, 2);
type("@unknown");
assert.equal(list.children[0].className, "search-empty");
assert.equal(timers.size, 0);
assert(press("Escape"));
assert.equal(input.attrs["aria-expanded"], "false");

type("portal");
googleResponse("portal");
head.children.at(-1).events.error();
list.children[0].events.click();
assert.equal(visits.length, 3);
type("portal");
const afterDismiss = googleResponse("portal");
press("Tab");
afterDismiss(["portal", ["late result"]]);
assert.equal(list.children.length, 0);

// A selection from before privacy mode must not open a newly hidden favorite.
state.tiles[0].category = "privat";
type("@portal");
const previous = list.children[0];
state.privacy = true;
previous.events.click();
assert.equal(visits.length, 3);
type("@portal");
assert.equal(list.children[0].className, "search-empty");
assert.equal(timers.size, 0);
state.privacy = false;
type("@portal");
assert.equal(list.children[0].children[2].textContent, "example.org");

state.isAdmin = false;
type("portal");
assert.equal(list.children.length, 0);
googleResponse("portal")(["portal", ["portal online"]]);
press("ArrowDown");
press("Enter");
assert.deepEqual(submits, ["portal online"]);
type("@portal");
assert.equal(list.children[0].className, "search-empty");
assert.equal(timers.size, 0);
console.log("PASS: local favorites, web search, keyboard, stale responses, invalid links and signed-out searches.");
