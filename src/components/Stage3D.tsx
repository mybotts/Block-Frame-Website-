"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import WorkLightbox from "@/components/WorkLightbox";
import type { WorkItem } from "@/lib/work";

/**
 * 3D hero stage: up to three work videos on planes in a shallow arc.
 * The cursor tilts the scene, dragging turns it further, and a click on a
 * plane opens that cut in the full player.
 * Falls back to a plain video when WebGL is unavailable or still loading.
 */
export default function Stage3D({ items }: { items: WorkItem[] }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const key = items.map((item) => item.src + item.aspect).join("|");
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let disposed = false;
    let teardown: (() => void) | undefined;

    const initialize = async () => {
      try {
        const THREE = await import("three");
        if (disposed) return;

        const list = itemsRef.current.slice(0, 3);

        const renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.domElement.style.width = "100%";
        renderer.domElement.style.height = "100%";
        renderer.domElement.style.display = "block";
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(32, 16 / 9, 0.1, 100);
        camera.position.set(0, 0, 9);

        const group = new THREE.Group();
        scene.add(group);

        // The frame colour comes from the theme, so the stage follows dark and light.
        const accentValue = getComputedStyle(document.documentElement)
          .getPropertyValue("--color-primary")
          .trim();
        const accent = new THREE.Color(accentValue || "#f0a44a");

        const planeSize = (aspect: string | undefined) =>
          aspect === "9:16" ? { w: 2.0, h: 3.556 } : { w: 3.2, h: 1.8 };
        const gap = 0.4;
        const sizes = list.map((item) => planeSize(item.aspect));
        const rowWidth = sizes.reduce((sum, size) => sum + size.w, 0) + gap * (list.length - 1);
        // Lay the planes out edge to edge, centred, so a row that mixes vertical
        // and horizontal masters never overlaps.
        const centres: number[] = [];
        let cursor = -rowWidth / 2;
        sizes.forEach((size) => {
          centres.push(cursor + size.w / 2);
          cursor += size.w + gap;
        });
        // A wider row needs a smaller pointer tilt and a camera far enough back
        // to keep both ends in frame.
        const tilt = rowWidth > 6 ? 0.26 : 0.36;
        const halfFov = (32 / 2) * (Math.PI / 180);
        const tallest = sizes.reduce((max, size) => Math.max(max, size.h), 0);
        // The box is not always 16:9, so the camera is fitted to the row in both
        // directions and refitted whenever the box changes shape.
        const fitCamera = (aspect: number) => {
          const widthFit = rowWidth / 2 / (Math.tan(halfFov) * aspect);
          const heightFit = tallest / 2 / Math.tan(halfFov);
          camera.position.set(0, 0, Math.max(6.4, Math.max(widthFit, heightFit) * 1.06));
        };
        fitCamera(16 / 9);

        const videos: HTMLVideoElement[] = [];
        const meshes: Array<InstanceType<typeof THREE.Mesh>> = [];
        const disposables: Array<{ dispose: () => void }> = [];

        // Every plane carries its poster from the first frame, so the stage is
        // complete as soon as the posters are in. It swaps in once they have all
        // loaded, or after a short timeout if one never arrives.
        let readySent = false;
        let readyTimer = 0;
        let pendingPosters = 0;
        const videoTimers: number[] = [];
        const markReady = () => {
          if (readySent || disposed) return;
          readySent = true;
          setReady(true);
        };

        list.forEach((item, index) => {
          const { w, h } = sizes[index];

          const video = document.createElement("video");
          video.muted = true;
          video.loop = true;
          video.playsInline = true;
          video.preload = "auto";
          video.crossOrigin = "anonymous";
          videos.push(video);

          const texture = new THREE.VideoTexture(video);
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.minFilter = THREE.LinearFilter;
          texture.magFilter = THREE.LinearFilter;
          disposables.push(texture);

          // The poster is a few kilobytes, so the plane is on screen at once and
          // the video only replaces it once it has a frame.
          const onPoster = () => {
            if (disposed) return;
            pendingPosters -= 1;
            if (pendingPosters <= 0) markReady();
          };
          if (item.poster) pendingPosters += 1;
          const posterTexture = item.poster
            ? new THREE.TextureLoader().load(item.poster, onPoster, undefined, onPoster)
            : null;
          if (posterTexture) {
            posterTexture.colorSpace = THREE.SRGBColorSpace;
            disposables.push(posterTexture);
          }

          const geometry = new THREE.PlaneGeometry(w, h);
          const material = new THREE.MeshBasicMaterial({ map: posterTexture ?? texture });
          disposables.push(geometry, material);

          const mesh = new THREE.Mesh(geometry, material);
          const depth = centres[index] / (rowWidth / 2 || 1);
          mesh.position.set(centres[index], 0, -Math.abs(depth) * 1.15);
          mesh.rotation.y = -depth * 0.44;

          const frameGeometry = new THREE.PlaneGeometry(w + 0.09, h + 0.09);
          const frameMaterial = new THREE.MeshBasicMaterial({
            color: accent,
            transparent: true,
            opacity: 0.55,
          });
          disposables.push(frameGeometry, frameMaterial);
          const frame = new THREE.Mesh(frameGeometry, frameMaterial);
          frame.position.z = -0.02;
          mesh.add(frame);

          video.addEventListener(
            "loadeddata",
            () => {
              if (disposed) return;
              material.map = texture;
              material.needsUpdate = true;
              const play = video.play();
              if (play && typeof play.catch === "function") play.catch(() => {});
            },
            { once: true }
          );

          group.add(mesh);
          meshes.push(mesh);
        });

        // Do not wait on a poster that never arrives.
        readyTimer = window.setTimeout(markReady, 800);

        let targetX = 0;
        let targetY = 0;
        let currentX = 0;
        let currentY = 0;
        let dragging = false;
        let dragX = 0;
        let dragY = 0;
        let lastX = 0;
        let lastY = 0;
        let downX = 0;
        let downY = 0;
        let clickCandidate = false;

        // Which plane, if any, sits under a point on screen. Only once the
        // scene has swapped in, so a click during loading does nothing.
        const raycaster = new THREE.Raycaster();
        const pick = (clientX: number, clientY: number) => {
          if (!readySent) return -1;
          const rect = host.getBoundingClientRect();
          const ndc = new THREE.Vector2(
            ((clientX - rect.left) / rect.width) * 2 - 1,
            -((clientY - rect.top) / rect.height) * 2 + 1
          );
          raycaster.setFromCamera(ndc, camera);
          const hit = raycaster.intersectObjects(meshes, false)[0];
          return hit ? meshes.indexOf(hit.object as InstanceType<typeof THREE.Mesh>) : -1;
        };

        const onPointerDown = (event: PointerEvent) => {
          if (!disposed) setInteracted(true);
          dragging = true;
          lastX = event.clientX;
          lastY = event.clientY;
          downX = event.clientX;
          downY = event.clientY;
          clickCandidate = true;
        };
        const onPointerUp = (event: PointerEvent) => {
          dragging = false;
          if (!clickCandidate || disposed) return;
          clickCandidate = false;
          const index = pick(event.clientX, event.clientY);
          if (index >= 0) setOpenIndex(index);
        };
        const onPointerMove = (event: PointerEvent) => {
          const rect = host.getBoundingClientRect();
          if (dragging) {
            if (Math.abs(event.clientX - downX) > 6 || Math.abs(event.clientY - downY) > 6) {
              clickCandidate = false;
            }
            dragX = Math.max(-0.9, Math.min(0.9, dragX + (event.clientX - lastX) * 0.006));
            dragY = Math.max(-0.5, Math.min(0.5, dragY + (event.clientY - lastY) * 0.004));
            lastX = event.clientX;
            lastY = event.clientY;
          }
          targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
          targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
          if (!dragging) {
            host.style.cursor = pick(event.clientX, event.clientY) >= 0 ? "pointer" : "grab";
          }
        };
        const onPointerLeave = () => {
          targetX = 0;
          targetY = 0;
          host.style.cursor = "";
        };
        host.addEventListener("pointerdown", onPointerDown);
        window.addEventListener("pointerup", onPointerUp);
        host.addEventListener("pointermove", onPointerMove);
        host.addEventListener("pointerleave", onPointerLeave);

        const resize = () => {
          const w = host.clientWidth || 1;
          const h = host.clientHeight || 1;
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          fitCamera(camera.aspect);
          camera.updateProjectionMatrix();
        };
        const observer = new ResizeObserver(resize);
        observer.observe(host);
        resize();

        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const timer = new THREE.Timer();
        let frameId = 0;

        const tick = (timestamp?: number) => {
          timer.update(timestamp);
          const t = timer.getElapsed();
          currentX += (targetX - currentX) * 0.06;
          currentY += (targetY - currentY) * 0.06;
          if (!dragging) {
            dragX *= 0.95;
            dragY *= 0.95;
          }
          group.rotation.y = currentX * tilt + dragX + (reducedMotion ? 0 : Math.sin(t * 0.35) * 0.05);
          group.rotation.x = -currentY * 0.18 - dragY;
          meshes.forEach((mesh, index) => {
            mesh.position.y = reducedMotion ? 0 : Math.sin(t * 0.6 + index * 1.3) * 0.06;
          });
          renderer.render(scene, camera);
          frameId = requestAnimationFrame(tick);
        };
        frameId = requestAnimationFrame(tick);

        // The posters are already up, so the videos stream in behind them. The
        // plane nearest the centre of the row takes the bandwidth first.
        const startVideos = () => {
          if (disposed) return;
          const order = centres
            .map((centre, index) => ({ index, distance: Math.abs(centre) }))
            .sort((a, b) => a.distance - b.distance);
          order.forEach(({ index }, rank) => {
            videoTimers.push(
              window.setTimeout(() => {
                if (disposed) return;
                videos[index].src = list[index].src;
                videos[index].load();
              }, rank * 350)
            );
          });
        };
        if (typeof requestIdleCallback === "function") {
          requestIdleCallback(startVideos, { timeout: 1200 });
        } else {
          window.setTimeout(startVideos, 400);
        }

        teardown = () => {
          window.clearTimeout(readyTimer);
          videoTimers.forEach((id) => window.clearTimeout(id));
          cancelAnimationFrame(frameId);
          observer.disconnect();
          host.removeEventListener("pointerdown", onPointerDown);
          window.removeEventListener("pointerup", onPointerUp);
          host.removeEventListener("pointermove", onPointerMove);
          host.removeEventListener("pointerleave", onPointerLeave);
          videos.forEach((video) => {
            video.pause();
            video.removeAttribute("src");
            video.load();
          });
          disposables.forEach((item) => item.dispose());
          renderer.dispose();
          renderer.domElement.remove();
        };
      } catch {
        if (!disposed) setFailed(true);
      }
    };
    // Keep gallery streams off the network until the gallery approaches.
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || disposed) return;
      observer.disconnect();
      void initialize();
    }, { rootMargin: "240px" });
    observer.observe(host);

    return () => {
      observer.disconnect();
      disposed = true;
      teardown?.();
    };
  }, [key]);

  const fallback = items[0];

  return (
    <>
      <div ref={hostRef} className="stage3d aspect-video w-full lg:aspect-[21/9]" aria-label="Recent work in 3D">
        {(!ready || failed) && fallback && (
          <div className="stage3d-fallback">
            {fallback.poster ? (
              <span
                className="stage3d-backdrop"
                style={{ backgroundImage: "url(" + fallback.poster + ")" }}
                aria-hidden="true"
              />
            ) : null}
            {/* A still, not a second copy of the video: the stage plays it once. */}
            <button
              type="button"
              className="stage3d-fallback-open"
              onClick={() => setOpenIndex(0)}
              aria-label={"Play " + fallback.title}
            >
              {fallback.poster ? (
                <Image
                  className="stage3d-fallback-image"
                  src={fallback.poster}
                  alt=""
                  fill
                  sizes="(max-width: 1280px) 100vw, 1184px"
                />
              ) : null}
              <span className="stage3d-fallback-play" aria-hidden="true">
                <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
                  <path d="M8 5.5v13l11-6.5-11-6.5z" />
                </svg>
              </span>
            </button>
          </div>
        )}
        {/* The planes live in the canvas, so keyboard users get the same cuts here. */}
        <div className="sr-only">
          {items.map((item, index) => (
            <button key={item.id} type="button" onClick={() => setOpenIndex(index)}>
              Play {item.title}
            </button>
          ))}
        </div>
        <span className={"stage3d-hint" + (interacted ? " is-hidden" : "")}>
          Drag to turn, click to watch
        </span>
      </div>

      {openIndex !== null ? (
        <WorkLightbox
          items={items}
          startIndex={openIndex}
          onClose={() => setOpenIndex(null)}
        />
      ) : null}
    </>
  );
}
