import { canTrack, readChoice } from "./consent";

export const META_PIXEL_ID = "1579153283872953";
export const META_PIXEL_SCRIPT_SRC = "https://connect.facebook.net/en_US/fbevents.js";

export interface FbqFn {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  push: FbqFn;
  loaded: boolean;
  version: string;
  queue: unknown[][];
  disablePushState?: boolean;
  allowDuplicatePageViews?: boolean;
}

declare global {
  interface Window {
    fbq?: FbqFn;
    _fbq?: FbqFn;
  }
}

let pixelInitialized = false;
let pixelRevoked = false;
let lastTrackedPath: string | null = null;

function ensureFbqStub(): FbqFn {
  if (window.fbq) return window.fbq;

  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) {
      fbq.callMethod.apply(fbq, args);
    } else {
      fbq.queue.push(args);
    }
  } as FbqFn;

  if (!window._fbq) window._fbq = fbq;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.queue = [];
  fbq.disablePushState = true;
  fbq.allowDuplicatePageViews = true;
  window.fbq = fbq;
  return fbq;
}

function injectPixelScript(): void {
  if (document.querySelector(`script[src="${META_PIXEL_SCRIPT_SRC}"]`)) return;
  const script = document.createElement("script");
  script.async = true;
  script.src = META_PIXEL_SCRIPT_SRC;
  document.head.appendChild(script);
}

export function revokeMetaPixel(): void {
  pixelRevoked = true;
  lastTrackedPath = null;
  if (pixelInitialized && window.fbq) {
    window.fbq("consent", "revoke");
  }
}

export async function syncMetaPixelPageView(pathname: string): Promise<boolean> {
  if (typeof window === "undefined") return false;

  const allowed = await canTrack("advertising");
  if (!allowed || readChoice("advertising") === "denied") {
    if (pixelInitialized) revokeMetaPixel();
    return false;
  }

  const fbq = ensureFbqStub();
  injectPixelScript();

  if (!pixelInitialized) {
    pixelInitialized = true;
    pixelRevoked = false;
    fbq("init", META_PIXEL_ID, {}, { agent: "lovable" });
  } else if (pixelRevoked) {
    pixelRevoked = false;
    fbq("consent", "grant");
  }

  if (lastTrackedPath !== pathname) {
    lastTrackedPath = pathname;
    fbq("track", "PageView");
  }

  return true;
}

export function handleMetaPixelConsentChange(): void {
  if (readChoice("advertising") === "denied") {
    revokeMetaPixel();
  }
}

export function resetMetaPixelStateForTests(): void {
  pixelInitialized = false;
  pixelRevoked = false;
  lastTrackedPath = null;
}