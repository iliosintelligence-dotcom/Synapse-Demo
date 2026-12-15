"use client";

import { useEffect, useState } from "react";
import { arrivalChannel, arrivalPost } from "@/lib/arrival";
import { routes } from "@/lib/routes";
import { useSaved } from "@/lib/saved";
import { Commute } from "./Commute";
import { CostsCard } from "./CostsCard";
import { Gallery } from "./Gallery";
import { Intelligence } from "./Intelligence";
import { ListedBy } from "./ListedBy";
import { Nearby } from "./Nearby";
import { OfferCard } from "./OfferCard";
import { Overview } from "./Overview";
import { SimilarHomes } from "./SimilarHomes";
import { Viewing } from "./Viewing";
import { WhatWeChecked } from "./WhatWeChecked";
import { fetchExactAddress, fetchProperty, recordChannelTouch } from "./queries";
import type { Property } from "./types";
import s from "./Property.module.css";
import { showsVerified } from "@/shared/listingBadge";

export function PropertyPage({ id }: { id: string }) {
  const [p, setP] = useState<Property | null | undefined>(undefined); // undefined = loading, null = not found
  const [exact, setExact] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [toast, setToast] = useState("");
  const { saved, toggle } = useSaved(id);

  useEffect(() => {
    let live = true;
    fetchProperty(id)
      .then((row) => {
        if (!live) return;
        setP(row);
        if (row) document.title = `${row.title}, Synapse`;
      })
      .catch(() => live && setFailed(true));
    fetchExactAddress(id).then((a) => live && setExact(a)).catch(() => {});

    const q = new URLSearchParams(window.location.search);
    // the channel in the address, else the one remembered from where this visitor first landed
    const channel = q.get("ch") || arrivalChannel();
    if (channel) {
      try { localStorage.setItem("syn_last_home", JSON.stringify({ id, ch: channel, ts: Date.now() })); } catch { /* storage blocked */ }
      recordChannelTouch(id, channel, q.get("post") || arrivalPost());
    }
    return () => { live = false; };
  }, [id]);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: p?.title ?? "A home on Synapse", url });
      else { await navigator.clipboard.writeText(url); setToast("Link copied. Paste it anywhere to share."); setTimeout(() => setToast(""), 3200); }
    } catch { /* the person closed the share sheet */ }
  };

  if (failed) return <main className={s.page}><p className={s.empty}>This listing couldn’t load. Check your connection and try again.</p></main>;
  if (p === undefined) return <main className={s.page}><p className={s.empty}>Loading listing…</p></main>;
  if (p === null) return <main className={s.page}><p className={s.empty}>This home is no longer listed. <a href={routes.browse()}>Back to your matches</a></p></main>;

  const takeRaw = Array.isArray(p.property_enrichment) ? p.property_enrichment[0] : p.property_enrichment;
  const take = takeRaw?.toju_summary ?? null;

  return (
    <main className={s.page}>
      <a className={s.back} href={routes.browse()}>← Back to matches</a>
      <div className={s.layout}>
        <div className={s.left}>
          <Gallery media={p.property_media} verified={showsVerified(p.verification_status)} />
          <Overview p={p} exactAddress={exact} />
        </div>
        <div className={s.right}>
          {take && (
            <section className={s.card}>
              <h2 className={s.lbl}>Tayo’s take</h2>
              <p className={s.take}>{take}</p>
            </section>
          )}
          <CostsCard p={p} />
          <OfferCard p={p} />
          <Intelligence p={p} />
          <Nearby p={p} />
          <Commute p={p} />
          <Viewing propertyId={p.id} />
          <ListedBy p={p} />
          <WhatWeChecked p={p} />
          <SimilarHomes city={p.city} excludeId={p.id} />
        </div>
      </div>

      <div className={s.dock}>
        <button type="button" className={`${s.dockBtn} ${saved ? s.dockOn : ""}`} aria-pressed={saved} onClick={toggle}>{saved ? "♥ Saved" : "♡ Save"}</button>
        <button type="button" className={s.dockBtn} onClick={share}>Share</button>
        <a className={s.contact} href={routes.tayoAbout(p.id)}>Contact</a>
      </div>
      {toast && <div className={s.toast} role="status">{toast}</div>}
    </main>
  );
}
