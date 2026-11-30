/** The five concurrent tracks from the approved material/pickup study.
 * Position contains lean; neither track uses the pickup orientation wrapper. */
export interface RecordFoldPose {
  body: string;
  hinge: string;
  lean?: string;
  back?: string;
  inner?: string;
  interrupted?: boolean;
}

export function recordFoldParts(body: HTMLElement | null, hinge: HTMLElement | null = null) {
  return {
    body,
    lean: body?.querySelector<HTMLElement>(".record-jacket__body") ?? null,
    hinge: hinge ?? body?.querySelector<HTMLElement>(".record-jacket__front-leaf") ?? null,
    back: body?.querySelector<HTMLElement>(".record-jacket__back-leaf") ?? null,
    inner: body?.querySelector<HTMLElement>(".record-jacket__back-inner") ?? null,
  };
}

export function sampleRecordFold(body: HTMLElement, hinge: HTMLElement): RecordFoldPose {
  const parts = recordFoldParts(body, hinge);
  const transform = (element: HTMLElement | null) =>
    element ? getComputedStyle(element).transform || "none" : "none";
  const interrupted = body.hasAttribute("data-folding");
  return {
    body: transform(parts.body),
    lean: transform(parts.lean),
    hinge: interrupted ? transform(parts.hinge) : "rotateY(-180deg)",
    back: transform(parts.back),
    inner: transform(parts.inner),
    interrupted,
  };
}

export function recordFoldTracks(
  parts: ReturnType<typeof recordFoldParts>,
  opening: boolean,
  initial?: RecordFoldPose,
  panel: "left" | "right" = "left",
) {
  const size = parts.body?.offsetWidth ?? 0;
  const frontal = "rotateX(0deg) rotateY(0deg) rotateZ(0deg)";
  const closed = {
    body: "none",
    lean: frontal,
    hinge: "translateZ(2px) rotateY(0deg)",
    back: "translateZ(-2px)",
    inner: "translateZ(1px)",
  };
  const opened = {
    body: panel === "left" ? `translateX(${size}px)` : "none",
    lean: frontal,
    hinge: "translateZ(0px) rotateY(-180deg)",
    back: "none",
    inner: "none",
  };
  const overview = {
    body: `translateX(${size * 0.25}px) scale(.5)`,
    lean: frontal,
    hinge: "translateZ(0px) rotateY(-168deg)",
    back: "translateZ(0px)",
    inner: "translateZ(0px)",
  };
  const nearCover = {
    body: `translate(${size * 0.025}px, ${size * 0.04}px) scale(.94)`,
    lean: "rotateX(8deg) rotateY(-16deg) rotateZ(-2deg)",
    hinge: "translateZ(2px) rotateY(-24deg)",
    back: "translateZ(-2px)",
    inner: "translateZ(1px)",
  };
  const from = { ...(opening ? closed : opened), ...initial };
  const final = opening ? opened : closed;
  const interrupted = initial?.interrupted === true;
  const duration = interrupted ? 420 : opening ? 900 : 780;
  const tracks = (Object.keys(parts) as (keyof typeof parts)[]).map((key) => {
    let frames: Keyframe[] = interrupted
      ? [{ transform: from[key], easing: "ease-out" }, { transform: final[key] }]
      : opening
        ? [
            { transform: from[key], offset: 0, easing: "ease-in-out" },
            { transform: nearCover[key], offset: 0.24, easing: "cubic-bezier(.3, 0, .25, 1)" },
            { transform: overview[key], offset: 0.6, easing: "ease-in-out" },
            { transform: overview[key], offset: 0.7, easing: "cubic-bezier(.3, 0, .2, 1)" },
            { transform: final[key], offset: 1 },
          ]
        : [
            { transform: from[key], offset: 0, easing: "cubic-bezier(.3, 0, .25, 1)" },
            { transform: overview[key], offset: 0.3, easing: "ease-in-out" },
            { transform: overview[key], offset: 0.38, easing: "cubic-bezier(.3, 0, .2, 1)" },
            { transform: nearCover[key], offset: 0.76, easing: "ease-in-out" },
            { transform: final[key], offset: 1 },
          ];
    if (key === "lean" && !interrupted) {
      const softer = "rotateX(6deg) rotateY(-12deg) rotateZ(-1.5deg)";
      frames = [
        { transform: from[key], offset: 0, easing: "ease-in-out" },
        {
          transform: opening ? nearCover.lean : softer,
          offset: opening ? 0.24 : 0.3,
          easing: "ease-in-out",
        },
        {
          transform: opening ? softer : nearCover.lean,
          offset: opening ? 0.7 : 0.76,
          easing: "cubic-bezier(.4, 0, .2, 1)",
        },
        { transform: final[key], offset: 1 },
      ];
    }
    return { element: parts[key], frames, final: final[key] };
  });
  return { tracks, duration };
}
