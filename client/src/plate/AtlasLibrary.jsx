// ⭐ D197 Wave 1 #7 (47h, lane atlas) · THE LIBRARY — OUTSIDE RESOURCES ONLY (D201 (4)); the approved canvas board `Library`
// (docs/sketches/final/project/Library.dc.html): the collections down the side, the region chips, then the collection —
// field notes as poster cards in a drawer per region, everything else as ruled catalogue cards; an empty collection is an
// EMPTY DRAWER that says so. The board's markup in plate classes (plate/atlasPlate.css).
import { RegionEmblem } from "./Drawings.jsx";
import "./atlasPlate.css";
import { InView } from "./windowing.js";   // ⭐ D208 L3 (47t): the third region's videos on draw as they near the screen

const plain = (e) => !(e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);
const CAT_ICONS = {
  notes: "M7 3h10v18H7z M10 9l5 3-5 3z", sources: "M6 3h9l3 3v15H6z M9 10h6 M9 14h6 M9 18h4", lectures: "M3 5h18v11H3z M8 20h8 M12 16v4",
  books: "M5 4h6v16H5z M13 4h6v16h-6z", courses: "M3 9l9-5 9 5-9 5z M7 11v5c3 2 7 2 10 0v-5", essays: "M4 5h16v14H4z M8 9h8 M8 13h8 M8 17h5",
  grounds: "M4 20l6-10 4 6 2-3 4 7z M15 4v5 M15 4l4 1.5-4 1.5", guides: "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21c1-4 4-6 8-6s7 2 8 6", glossary: "M6 4h11v16H6z M9 8h5 M9 12h5",
  subjects: "M4 5h7v14H4z M13 5h7v14h-7z M6 9h3 M15 9h3",   // ⭐ D209: the volumes
};

/** The side: the Library's title card and its collections (the current one in clay). */
export function LibraryAside({ cats = [], current, onCat, title = "Outside reading and videos the lessons use" }) {
  return (
    <aside className="pl-at-laside" aria-label="Library collections">
      <div className="pl-at-laside__card">
        <span className="pl-at-laside__k">Library</span>
        <span className="pl-at-laside__title">{title}</span>
      </div>
      <nav className="pl-at-laside__nav" aria-label="Collections">
        {cats.map((c) => (
          <button key={c.id} type="button" className="pl-at-lcat" aria-current={current === c.id ? "true" : undefined} onClick={() => onCat?.(c.id)} data-collection={c.id}>
            <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" strokeWidth={current === c.id ? 1.9 : 1.7} strokeLinecap="round" strokeLinejoin="round" className="pl-at-lcat__icon"><path d={CAT_ICONS[c.icon] || CAT_ICONS.notes}/></svg>
            <span className="pl-at-lcat__label">{c.label}</span><span className="pl-at-lcat__count">{c.count}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
}

/** The region chips: Every region + each region the collection holds something from. */
export function LibraryChips({ chips = [], current = "all", onChip }) {
  return (
    <div className="pl-at-lchips" role="group" aria-label="Filter by region">
      {chips.map((c) => (
        <button key={c.id} type="button" className="pl-at-lchip" aria-pressed={current === c.id} onClick={() => onChip?.(c.id)} data-region={c.region}>
          <span className="pl-at-lchip__tag" data-all={c.id === "all" ? "" : undefined}>{c.tag}</span>{c.label}<span className="pl-at-lchip__count">{c.count}</span>
        </button>
      ))}
    </div>
  );
}

/** A field note's thumbnail. ⭐ 47s (owner 12-02: "the black theme was not approved, do something like the thumbnails of
 *  subject menu, computing vol 1, inline with our plate system"): no dark poster — the region's tinted plate with its emblem,
 *  as the VOL. I menu draws a region (VolumesPanel), the kicker and length in mono, the lesson's phrase in ink, play + progress
 *  in the region's colour; then the label strip. Every colour a plate token, so it follows the theme. */
export function LibraryNote({ code, kicker, duration, pre, hl, post, progress = 0, views, title, creator, href, onOpen, region }) {
  return (
    <a className="pl-at-note" href={href} target={href && /^https?:/.test(href) ? "_blank" : undefined} rel="noopener noreferrer" onClick={() => onOpen?.()}>
      <span className="pl-at-note__poster">
        <span className="pl-at-note__top">
          <span className="pl-at-note__k">{kicker || ""}</span>
          {duration ? <span className="pl-at-note__dur">{duration}</span> : null}
        </span>
        {region ? <span className="pl-at-note__art" aria-hidden="true"><RegionEmblem kind={region.kind} region={region.roman} size={64}/></span> : null}
        <span className="pl-at-note__text">{pre}{hl ? <> <span className="pl-at-note__hi">{hl}</span></> : null}{post ? ` ${post}` : null}</span>
        <span className="pl-at-note__play">
          <span className="pl-at-note__btn" aria-hidden="true"><svg width="11" height="11" viewBox="0 0 24 24" style={{ fill: "var(--pl-card)" }}><path d="M7 4l13 8-13 8z"/></svg></span>
          <span className="pl-at-note__track" role="img" aria-label={`${Math.round(progress * 100)}% watched`}><span style={{ width: `${Math.round(progress * 100)}%` }}/></span>
        </span>
      </span>
      <span className="pl-at-note__strip">
        <span className="pl-at-note__row"><span>{code}</span>{views ? <span className="pl-at-note__views">{views}</span> : null}</span>
        <span className="pl-at-note__title">{title}</span>
        {creator ? <span className="pl-at-note__by">{creator}</span> : null}
      </span>
    </a>
  );
}

/** A catalogue card (a source on file): call number, where it appeared, the serif title, who, why it matters, its region.
 *  (D209 (d): no lesson-done state on the card.) */
/** ⭐ 47s P3 (owner 12-01: "for the books in the atlas, get their cover for the thumbnail and neatly frame it to give a sharp
 *  look"): a book's cover, framed — a 2:3 board with a thin ink edge and the plate's hard shadow, the stored picture
 *  (GET /api/thumbs/:hash, never hot-linked) or, with none, the title and author set in type on the same board. */
export function BookCover({ src, title, authors }) {
  return (
    <span className="pl-at-cover" data-cover={src ? "picture" : "type"}>
      {src ? <img src={src} alt={`Cover of ${title}`} loading="lazy" decoding="async"/>
        : <span className="pl-at-cover__type" aria-hidden="true"><b>{title}</b>{authors ? <span>{authors}</span> : null}</span>}
    </span>
  );
}

// ⛔ D209 (d) (owner 12-02: "yes"): the proof toggle, its stamp, the done state and the per-collection counter are removed —
// the card keeps its call number, venue, title, authors, why it matters and region, and its lesson's link.
export function LibrarySource({ call, venue, title, authors, why, region, href, action, onOpen, cover }) {
  return (
    <div className="pl-at-src" data-region={region?.roman} data-has-cover={cover !== undefined ? "" : undefined}>
      <span aria-hidden="true" className="pl-at-src__hole"/>
      {cover !== undefined ? <BookCover src={cover} title={title} authors={authors}/> : null}
      <span className="pl-at-src__top"><span className="pl-at-src__call">{call}</span>{venue ? <span className="pl-at-src__venue">{venue}</span> : null}</span>
      {href ? <a className="pl-at-src__title" href={href} target="_blank" rel="noopener noreferrer" onClick={() => onOpen?.()}>{title}</a> : <span className="pl-at-src__title">{title}</span>}
      {authors ? <span className="pl-at-src__authors">{authors}</span> : null}
      {why ? <span className="pl-at-src__why">{why}</span> : null}
      <span className="pl-at-src__foot">
        <span className="pl-at-src__region">Region {region?.roman} · {region?.name}</span>
        {action ? (action.href
          ? <a className="pl-at-src__btn" href={action.href} onClick={(e) => { if (action.onClick && plain(e)) { e.preventDefault(); action.onClick(); } }}>{action.label}</a>
          : <button type="button" className="pl-at-src__btn" onClick={action.onClick}>{action.label}</button>) : null}
      </span>
    </div>
  );
}

/** A collection's heading row. */
export function CollectionHead({ kicker, title, aside }) {
  return (
    <div className="pl-at-lhead">
      <div><span className="pl-at-k pl-at-k--clay pl-at-lhead__k">{kicker}</span><h1 className="pl-at-lhead__title">{title}</h1></div>
      {aside}
    </div>
  );
}

/** A drawer of field notes for one region. */
export function NotesDrawer({ region, count, children }) {
  return (
    <section className="pl-at-drawer" data-region={region.roman} aria-label={`Region ${region.roman}, ${region.name}`}>
      <div className="pl-at-drawer__head">
        <span className="pl-at-drawer__emblem"><RegionEmblem kind={region.kind} region={region.roman} size={48}/></span>
        <span className="pl-at-drawer__text"><span className="pl-at-drawer__k">Region {region.roman}</span><span className="pl-at-drawer__name">{region.name}</span></span>
        <span className="pl-at-grow"/>
        <span aria-hidden="true" className="pl-at-drawer__pull"/>
        <span className="pl-at-drawer__count">{count} video{count === 1 ? "" : "s"}</span>
      </div>
      <div className="pl-at-drawer__row">{children}</div>
    </section>
  );
}

/** The empty drawer: the collection's name and what to do instead. */
export function EmptyDrawer({ title, text, action }) {
  return (
    <div className="pl-at-empty at-in" data-empty-drawer="">
      <span className="pl-at-empty__k">Nothing here yet</span>
      <h1 className="pl-at-empty__title">{title}</h1>
      <p className="pl-at-empty__text">{text}</p>
      {action ? <a className="pl-at-src__btn" href={action.href} onClick={(e) => { if (action.onClick && plain(e)) { e.preventDefault(); action.onClick(); } }}>{action.label}</a> : null}
    </div>
  );
}

/** The Library's main column on real data (pages/atlas/AtlasVolume.jsx): chips, then the collection's view. */
export function LibraryShelfView({ status, onRetry, cat, view, items = [], mod = "all", onMod, onOpen, callNumber, lessonHref, onLesson, glossaryHref, onGlossary, shelfHref, onShelf,
  courses = null, subjects = null, onGo }) {
  if (status === "loading") return <main className="pl-at-lmain"><p className="pl-at-msg" role="status">Opening the Library…</p></main>;
  if (status === "error") return <main className="pl-at-lmain"><p className="pl-at-msg" role="alert">The Library didn’t load. <button type="button" className="pl-btn" onClick={onRetry}>Try again</button></p></main>;
  if (view === "courses" && courses) return <main className="pl-at-lmain"><CoursesShelf {...courses} onOpen={onOpen} onGo={onGo}/></main>;
  if (view === "subjects" && subjects) return <main className="pl-at-lmain"><SubjectsShelf {...subjects} onGo={onGo}/></main>;
  const regions = [];
  for (const x of items) if (!regions.some((r) => r.roman === x.region.roman)) regions.push(x.region);
  const chips = [{ id: "all", tag: "All", label: "Every region", count: String(items.length) },
    ...regions.map((r) => ({ id: r.roman, tag: r.roman, label: r.name, region: r.roman, count: String(items.filter((x) => x.region.roman === r.roman).length) }))];
  const shown = items.filter((x) => mod === "all" || x.region.roman === mod);
  if (view === "glossary") {
    return <main className="pl-at-lmain"><EmptyDrawer title={cat.label} text="The glossary is part of Atlas: every term, what it means, and how many job postings ask for it."
      action={{ label: "Open the glossary", href: glossaryHref, onClick: onGlossary }}/></main>;
  }
  if (!items.length) {
    return <main className="pl-at-lmain"><EmptyDrawer title={cat.label} text="Nothing here yet. Atlas’s own courses and guides have their own page."
      action={{ label: "Courses and guides", href: shelfHref, onClick: onShelf }}/></main>;
  }
  const chipRow = <LibraryChips chips={chips} current={chips.some((c) => c.id === mod) ? mod : "all"} onChip={onMod}/>;
  if (view === "notes") {
    return (
      <main className="pl-at-lmain">
        {chipRow}
        <div className="pl-at-lview at-in">
          <CollectionHead kicker="Videos" title="Short videos, by region" aside={<span className="pl-at-lhead__note">Each video opens on its own site. Opening it from here counts toward its lesson.</span>}/>
          {regions.filter((r) => mod === "all" || r.roman === mod).map((r, ri) => {
            const notes = shown.filter((x) => x.region.roman === r.roman);
            const drawer = (
              <NotesDrawer key={r.roman} region={r} count={notes.length}>
                {notes.map((x, i) => (
                  <LibraryNote key={x.id} region={r} code={`${r.roman}.${i + 1}`} kicker={x.kind} pre={x.lesson.title} title={x.title} creator={x.by}
                    progress={x.opened ? 1 : 0} views={x.opened ? "Opened" : null} href={x.url} onOpen={() => onOpen?.(x)}/>
                ))}
              </NotesDrawer>
            );
            return ri < 2 ? drawer : <InView key={r.roman} minHeight={300}>{drawer}</InView>;
          })}
        </div>
      </main>
    );
  }
  return (
    <main className="pl-at-lmain">
      {chipRow}
      <div className="pl-at-lview pl-at-lview--cards at-in">
        <CollectionHead kicker="Library" title={cat.label}/>
        <div className="pl-at-srcs">
          {shown.map((x, i) => (
            <LibrarySource key={x.id} call={callNumber(x, i)} venue={x.kind} title={x.title} authors={x.by} why={x.lesson.goal || x.lesson.title} region={x.region}
              href={x.url} onOpen={() => onOpen?.(x)} cover={x.cover}
              action={{ label: "Go to its lesson", href: lessonHref(x), onClick: () => onLesson(x) }}/>
          ))}
        </div>
      </div>
    </main>
  );
}

// ⭐ D209 (owner 12-02) · THE COURSES COLLECTION: Atlas's own courses (opened in place) and the outside courses the lessons link
// to (opened on their own site, never hosted), grouped by provider · domain · level · format. ⭐ owner 12-02 ("use the proper grid
// like structured setup with proper thumbnails and indexing for the courses too, refer to how the books section is done"): each
// course is a catalogue card in the Books grid — its call number, provider · format, a framed thumbnail (the stored picture, or
// the region's emblem set on its plate with the provider's name), the serif title, level, why it matters and its region.
export function CourseThumb({ src, title, provider, region }) {
  return (
    <span className="pl-at-cthumb" data-thumb={src ? "picture" : "plate"} data-region={region?.roman}>
      {src ? <img src={src} alt={`${title}`} loading="lazy" decoding="async"/>
        : <span className="pl-at-cthumb__plate" aria-hidden="true">
            {region ? <RegionEmblem kind={region.kind} region={region.roman} size={56}/> : null}
            <b>{provider}</b>
          </span>}
    </span>
  );
}

/** A course's call number: its region's numeral, its place in the group, the provider's first three letters (the Books rule). */
export const courseCall = (c, i) => `${c.domain?.roman || "—"}.${i + 1} ${String(c.provider || "").replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase()}`;

export function CoursesShelf({ groupings = [], by = "provider", onBy, groups = [], onOpen, onGo, kicker = "Library", note = "Atlas’s own courses open here. Outside courses open on their own site." }) {
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  return (
    <div className="pl-at-lview pl-at-lview--cards at-in" data-courses-shelf={by}>
      <CollectionHead kicker={kicker} title="Courses" aside={<span className="pl-at-lhead__note">{note}</span>}/>
      <div className="pl-at-lchips" role="group" aria-label="Group the courses">
        {groupings.map((g) => (
          <button key={g.id} type="button" className="pl-at-lchip" aria-pressed={by === g.id} onClick={() => onBy?.(g.id)} data-course-grouping={g.id}>{g.label}</button>
        ))}
      </div>
      {!total ? <EmptyDrawer title="Courses" text="No courses yet."/> : groups.map((g) => (
        <section key={g.id} className="pl-at-cgroup" data-course-group={g.id} aria-label={g.title}>
          <h2 className="pl-at-cgroup__title">{g.title}<span className="pl-at-lchip__count">{g.items.length}</span></h2>
          <div className="pl-at-srcs">
            {g.items.map((c, i) => {
              const own = (e) => { if (onGo && plain(e)) { e.preventDefault(); onGo(c.href); } };
              return (
                <div key={c.id} className="pl-at-src pl-at-src--course" data-course-own={c.own ? "" : undefined} data-region={c.domain?.roman}>
                  <span aria-hidden="true" className="pl-at-src__hole"/>
                  <CourseThumb src={c.thumb} title={c.title} provider={c.provider} region={c.domain}/>
                  <span className="pl-at-src__top"><span className="pl-at-src__call">{courseCall(c, i)}</span><span className="pl-at-src__venue">{c.provider} · {c.format}</span></span>
                  {c.own
                    ? <a className="pl-at-src__title" href={c.href} onClick={own}>{c.title}</a>
                    : <a className="pl-at-src__title" href={c.href} target="_blank" rel="noopener noreferrer" onClick={() => onOpen?.(c)}>{c.title}</a>}
                  <span className="pl-at-src__authors">{[c.level, c.own && c.lessons ? `${c.lessons} lessons` : null].filter(Boolean).join(" · ")}</span>
                  {c.line ? <span className="pl-at-src__why">{c.own ? c.line : `For the lesson: ${c.lesson?.title || c.line}`}</span> : null}
                  <span className="pl-at-src__foot">
                    <span className="pl-at-src__region">{c.domain ? `Region ${c.domain.roman} · ${c.domain.name}` : "Atlas"}</span>
                    {c.own ? <a className="pl-at-src__btn" href={c.href} onClick={own}>Open the course</a>
                      : <a className="pl-at-src__btn" href={c.href} target="_blank" rel="noopener noreferrer" onClick={() => onOpen?.(c)}>Open on its site ↗</a>}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

// ⭐ D209 · THE SUBJECTS COLLECTION: the volumes (VOL. I Computing; the next in preparation) and the eight regions, each opening
// the Gazetteer filtered to that region.
export function SubjectsShelf({ volume, regions = [], onGo }) {
  const go = (href) => (e) => { if (onGo && plain(e)) { e.preventDefault(); onGo(href); } };
  return (
    <div className="pl-at-lview at-in" data-subjects-shelf="">
      <CollectionHead kicker="Library" title="Subjects"/>
      <div className="pl-at-subjects">
        <a className="pl-at-subject" href={volume.href} onClick={go(volume.href)} data-volume={volume.tag}>
          <span className="pl-at-src__call">{volume.tag}</span><span className="pl-at-subject__name">{volume.name}</span><span className="pl-at-crow__line">{volume.line}</span>
        </a>
        <span className="pl-at-subject" data-next="" aria-disabled="true">
          <span className="pl-at-src__call">VOL. II</span><span className="pl-at-subject__name">In preparation</span><span className="pl-at-crow__line">Added here when it’s ready</span>
        </span>
      </div>
      <div className="pl-at-srcs">
        {regions.map((r) => (
          <a key={r.roman} className="pl-at-subject pl-at-subject--region" href={r.href} onClick={go(r.href)} data-region={r.roman}>
            <RegionEmblem kind={r.kind} region={r.roman} size={56}/>
            <span className="pl-at-src__call">Region {r.roman}</span><span className="pl-at-subject__name">{r.name}</span><span className="pl-at-crow__line">{r.line}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
