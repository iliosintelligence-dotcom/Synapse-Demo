"use client";
/**
 * A Proxim ad spot, using Proxim's official website SDK exactly as the app
 * owner guide shows it (https://app.useproxim.site/guides/app-owners/):
 *
 *   <script async src="https://api.useproxim.site/sdk/proxim.js"></script>
 *   proximq.push(['init', { apiKey, baseUrl: 'https://api.useproxim.site' }]);
 *   <div data-proxim-placement="browse_feed"></div>
 *
 * The script is added once, the first time an ad spot appears. Each spot then
 * asks it to fill any empty ad spots (renderAll), which also covers pages
 * React shows later without a full reload. The SDK draws the ad in its own
 * isolated box (shadow DOM), counts a view after one second at least half on
 * screen, and opens the advertiser's link on a tap.
 *
 * The key comes from NEXT_PUBLIC_PROXIM_API_KEY (Vercel > Settings >
 * Environment Variables; it's an app owner key from the Proxim dashboard,
 * meant to be public like the Supabase publishable key). Without it nothing
 * loads and nothing shows. While the app is in test mode on Proxim, the spot
 * shows a blue Proxim sample ad.
 */
import { useEffect } from "react";
import type React from "react";

const API_KEY = process.env.NEXT_PUBLIC_PROXIM_API_KEY ?? "";
const SDK_URL = "https://api.useproxim.site/sdk/proxim.js";
const BASE_URL = "https://api.useproxim.site";

type ProximQueue = { push: (cmd: unknown) => void };
declare global {
  interface Window {
    proximq?: ProximQueue | unknown[];
  }
}

let started = false;

/** Queue the init command and add the official script (once per page load). */
function startProxim() {
  if (started) return;
  started = true;
  window.proximq = window.proximq || [];
  (window.proximq as ProximQueue).push(["init", { apiKey: API_KEY, baseUrl: BASE_URL }]);
  const s = document.createElement("script");
  s.async = true;
  s.src = SDK_URL;
  document.body.appendChild(s);
}

export function ProximAd({ placement, screen, style }: { placement: string; screen?: string; style?: React.CSSProperties }) {
  useEffect(() => {
    if (!API_KEY) return;
    startProxim();
    // Works before and after the script has loaded (the SDK replays the queue).
    (window.proximq as ProximQueue).push(["renderAll"]);
  }, [placement]);

  if (!API_KEY) return null;
  return <div style={style} data-proxim-placement={placement} data-proxim-screen={screen} />;
}
