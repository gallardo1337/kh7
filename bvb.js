"use strict";
(() => {
  let cache = null, pending = null;
  const el = (tag,text,cls) => { const n=document.createElement(tag); if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n; };
  const isBVB = team => Number(team?.teamId ?? team?.teamInfoId) === 7 && !/\b(?:ii|u\s?-?\d{2}|frauen|women|jugend|youth|amateur|reserve)\b/i.test(team?.teamName || "");
  const clubCrests = [
    [/dortmund/i, "borussia-dortmund", "BVB"],
    [/bayern/i, "bayern-munich", "FCB"],
    [/leverkusen/i, "bayer-leverkusen", "B04", "wide"],
    [/leipzig/i, "rb-leipzig", "RBL", "wide"],
    [/freiburg/i, "sc-freiburg", "SCF", "tall"],
    [/augsburg/i, "fc-augsburg", "FCA", "tall"],
    [/werder|bremen/i, "werder-bremen", "SVW", "tall"],
    [/mainz/i, "mainz-05", "M05"],
    [/elversberg/i, "sv-elversberg", "ELV"],
    [/stuttgart/i, "vfb-stuttgart", "VFB"],
    [/hamburg|\bhsv\b/i, "hamburger-sv", "HSV", "wide"],
    [/schalke/i, "schalke-04", "S04"],
    [/eintracht.*frankfurt/i, "eintracht-frankfurt", "SGE"],
    [/k[oö]ln|koeln/i, "1-fc-koln", "KOE"],
    [/hoffenheim/i, "tsg-hoffenheim", "TSG"],
    [/gladbach/i, "borussia-monchengladbach", "BMG", "tall"],
    [/paderborn/i, "SC_Paderborn_07_Logo_new", "SCP", "wide"],
    [/union.*berlin/i, "1._FC_Union_Berlin_Logo", "FCU", "wide"],
    [/aston\s+villa/i, "aston-villa", "AVL", "tall"],
    [/aek\s+athen/i, "aek-athens", "AEK", "tall"]
  ];
  function clubCrest(team) {
    const name = team?.teamName || "";
    const club = clubCrests.find(([pattern]) => pattern.test(name));
    if (club) {
      const [, file, code, shape] = club;
      return { url: `images/bvb/${file}.svg`, code, shape };
    }
    const url = /\bsabah\b/i.test(name) ? "https://sabahfc.az/static/dist/img/SABAH%20FC%20LOGO%201.png" : team?.teamIconUrl;
    const code = team?.shortName?.match(/^[a-z0-9]{3}$/i)?.[0] ||
      name.replace(/^(?:FC|FK|SC|SV|TSG)\s+/i, "").slice(0, 3) || "???";
    return { url, code: code.toUpperCase() };
  }
  function competition(match) {
    const name = `${match.leagueName || ""} ${match.leagueShortcut || ""}`;
    if (/women|frauen|youth|jugend|junior|u-?\d{2}|regionalliga|(?:2|3)\.\s*bundesliga/i.test(name)) return null;
    if (/champions\s*league|(?:^|\s)ucl(?:\s|$)/i.test(name)) return {code:"CL",name:"UEFA Champions League",logo:"images/bvb/uefa-champions-league.svg"};
    if (/dfb[ -]?pokal/i.test(name)) return {code:"DFB",name:"DFB-Pokal",logo:"images/bvb/dfb-pokal.svg"};
    if (/bundesliga|(?:^|\s)bl1(?:\s|$)/i.test(name)) return {code:"BL",name:"Bundesliga",logo:"images/bvb/bundesliga-germany.svg"};
    return null;
  }
  // OpenLigaDB sometimes supplies an embedded raster image instead of a link.
  function validLogo(url) {
    return typeof url === "string" && (
      /^images\/bvb\/[\w.-]+\.svg$/.test(url) || /^https:\/\//i.test(url) ||
      /^data:image\/(?:png|jpeg|webp);base64,[a-z0-9+/]+=*$/i.test(url)
    );
  }
  function logo(url, label, cls, fallback, backupUrl) {
    const wrap = el("span", undefined, cls);
    wrap.setAttribute("title", label);
    wrap.setAttribute("aria-hidden", "true");
    const text = el("span", fallback, "bvb-logo-fallback");
    wrap.append(text);
    if (!validLogo(url)) return wrap;

    const img = el("img");
    img.alt = label;
    img.referrerPolicy = "no-referrer";
    img.addEventListener("load", () => { text.className = "hidden"; });
    img.addEventListener("error", () => {
      if (backupUrl !== url && validLogo(backupUrl)) {
        img.src = backupUrl;
        backupUrl = null;
        return;
      }
      img.className = "hidden";
      text.className = "bvb-logo-fallback";
    });
    img.src = url;
    wrap.append(img);
    return wrap;
  }
  function teamLabel(team, compact = false) {
    const name = team?.teamName || "Unbekannter Verein";
    const node = el("span", undefined, "bvb-team");
    node.setAttribute("title", name);
    if (isBVB(team)) node.classList.add("bvb-dortmund");
    const { url, code, shape } = clubCrest(team);
    const label = compact ? code : team?.shortName || name;
    const cls = shape ? `bvb-team-logo bvb-team-logo-${shape}` : "bvb-team-logo";
    const badge = logo(url, name, cls, label === code ? "" : code, team?.teamIconUrl);
    node.append(badge, el("span", label, "bvb-team-name"));
    return node;
  }
  const kickoff = match => { const utc=match.matchDateTimeUTC; return utc ? new Date(/[zZ]|[+-]\d\d:\d\d$/.test(utc)?utc:`${utc}Z`) : null; };
  const season = () => { const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Berlin",year:"numeric",month:"numeric"}).formatToParts(new Date());const year=Number(parts.find(p=>p.type==="year").value),month=Number(parts.find(p=>p.type==="month").value);return month>=7?year:year-1; };
  async function get(path) {
    const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),15000);
    try { const r=await fetch(`https://api.openligadb.de/${path}`,{signal:controller.signal});if(!r.ok)throw Error("Datenquelle nicht erreichbar");const data=await r.json();if(!Array.isArray(data))throw Error("Ungültige Antwort");return data; } finally {clearTimeout(timer);}
  }
  async function load() {
    if(pending)return pending;
    pending=(async()=>{
      const currentSeason=season(); const results=await Promise.allSettled([get(`getmatchesbyteamid/7/1/20`),get(`getbltable/bl1/${currentSeason}`)]);
      const old=cache?.season===currentSeason?cache:null;
      cache={season:currentSeason,at:Date.now(),matches:results[0].status==="fulfilled"?results[0].value:old?.matches,table:results[1].status==="fulfilled"?results[1].value:old?.table,errors:results.map(r=>r.status==="rejected"),updated:new Date()};
    })().finally(()=>pending=null);return pending;
  }
  function fixture(match, featured) {
    const comp = competition(match);
    const date = kickoff(match);
    const timeZone = "Europe/Berlin";
    const day = date.toLocaleDateString("de-DE", {
      timeZone, weekday: "short", day: "2-digit", month: featured ? "short" : "2-digit"
    });
    const time = date.toLocaleTimeString("de-DE", { timeZone, hour: "2-digit", minute: "2-digit" });
    const row = el("article", undefined, "bvb-match");
    row.setAttribute("aria-label", `${comp.name}: ${day} ${time}, ${match.team1.teamName} gegen ${match.team2.teamName}`);

    const league = el("span", undefined, "bvb-competition");
    league.setAttribute("title", comp.name);
    league.append(logo(comp.logo, comp.name, `bvb-competition-logo bvb-competition-${comp.code.toLowerCase()}`, comp.code));
    const when = el("time", undefined, "bvb-kickoff");
    when.setAttribute("datetime", date.toISOString());
    when.append(el("span", day), el("strong", time));
    const home = teamLabel(match.team1, !featured);
    const away = teamLabel(match.team2, !featured);
    home.classList.add("bvb-home");
    away.classList.add("bvb-away");
    if (featured) {
      row.classList.add("bvb-featured");
      league.append(el("span", comp.code === "CL" ? "Champions League" : comp.name));
      if (match.group?.groupName) league.append(el("span", match.group.groupName, "bvb-round"));
      const venue = isBVB(match.team1) ? "Heimspiel" : "Auswärtsspiel";
      row.append(league, home, when, el("span", venue, "bvb-venue"), away);
    } else {
      row.append(league, when, home, el("span", "–", "bvb-versus"), away);
    }
    return row;
  }

  function standings(teams) {
    const table = el("table", undefined, "bvb-table");
    table.setAttribute("aria-label", "Aktuelle Bundesliga-Tabelle");
    const head = el("thead"), header = el("tr");
    for (const [name, title] of [["#", "Platz"], ["Verein", "Verein"], ["Sp.", "Spiele"], ["TD", "Tordifferenz"], ["Pkt.", "Punkte"]]) {
      const th = el("th", name);
      th.setAttribute("scope", "col");
      th.setAttribute("title", title);
      header.append(th);
    }
    head.append(header);
    const body = el("tbody");
    // Keep the source's tie-break order.
    teams.forEach((team, index) => {
      const row = el("tr");
      if (isBVB(team)) row.className = "bvb-highlight";
      const club = el("td");
      club.append(teamLabel(team));
      const diff = team.goalDiff > 0 ? `+${team.goalDiff}` : team.goalDiff;
      row.append(el("td", String(index + 1)), club);
      for (const value of [team.matches, diff, team.points]) row.append(el("td", String(value ?? "—")));
      body.append(row);
    });
    table.append(head, body);
    return table;
  }

  function paint(parent) {
    parent.replaceChildren();
    const notice = message => parent.append(el("p", message, "module-muted"));
    if (!cache) return notice("BVB-Daten werden geladen …");
    if (cache.errors[0]) notice("Spiele konnten nicht aktualisiert werden.");
    const since = Date.now() - 2 * 60 * 60 * 1000;
    const matches = (cache.matches || []).filter(m =>
      !m.matchIsFinished && competition(m) && (isBVB(m.team1) || isBVB(m.team2)) &&
      kickoff(m)?.getTime() > since
    ).sort((a, b) => kickoff(a) - kickoff(b)).slice(0, 5);
    if (matches.length) {
      const list = el("div", undefined, "bvb-matches");
      matches.forEach((match, i) => list.append(fixture(match, i === 0)));
      parent.append(list);
    } else if (!cache.errors[0]) notice("Keine kommenden Spiele verfügbar.");

    const title = el("h4", "Bundesliga", "bvb-table-title");
    title.append(el("span", `${cache.season}/${String(cache.season + 1).slice(-2)}`));
    parent.append(title);
    if (cache.errors[1]) notice("Tabelle konnte nicht aktualisiert werden.");
    if (cache.table?.length) parent.append(standings(cache.table));
    else if (!cache.errors[1]) notice("Noch keine Tabelle verfügbar.");
  }
  window.KH7_RENDER_BVB = parent => {paint(parent);if(!cache||cache.season!==season()||Date.now()-cache.at>=900000)load().then(()=>paint(parent));};
  window.setInterval(()=>{const nodes=[...document.querySelectorAll("[data-bvb-content]")];if(!document.hidden&&nodes.length)load().then(()=>nodes.forEach(paint));},900000);
})();
