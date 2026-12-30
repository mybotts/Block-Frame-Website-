"use client";

import { useState, useSyncExternalStore } from "react";
import IrisForm from "@/components/IrisForm";

const X_PROFILE = "https://x.com/blockframelabs";
const SHARE_URL = "https://www.blockframe.cloud/iris";
const SHARE_TEXT =
  "I just picked up Iris, the free skill from @blockframelabs that turns a talking take into a premium 9:16 short.";
const STORAGE_KEY = "iris_gate_v1";

type Step = "follow" | "share";

const shareHref =
  "https://twitter.com/intent/tweet?text=" +
  encodeURIComponent(SHARE_TEXT) +
  "&url=" +
  encodeURIComponent(SHARE_URL);

function subscribe(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener("iris-gate", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("iris-gate", onChange);
  };
}

function getSnapshot(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "done";
  } catch {
    return false;
  }
}

function getServerSnapshot(): boolean {
  return false;
}

/**
 * Gate in front of the Iris email form: follow @blockframelabs on X, share
 * Iris, then the email form appears. Completed steps are remembered in the
 * browser, so returning visitors go straight to the form. It is an
 * honour-system step: nothing here proves the follow or the share.
 */
export default function IrisGate() {
  const done = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [step, setStep] = useState<Step>("follow");
  const [showAgain, setShowAgain] = useState(false);

  const finish = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, "done");
    } catch {
      // ignore
    }
    window.dispatchEvent(new Event("iris-gate"));
  };

  if (done && !showAgain) {
    return (
      <div className="grid gap-4">
        <IrisForm />
        <button
          type="button"
          onClick={() => {
            setStep("follow");
            setShowAgain(true);
          }}
          className="justify-self-start text-xs font-semibold text-text-muted underline decoration-border-hover underline-offset-4 hover:text-text-primary"
        >
          Show the follow and share steps again
        </button>
      </div>
    );
  }

  return (
    <section aria-label="Before you download" className="vf-card grid gap-4 p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="vf-kicker">{step === "follow" ? "Step 01 / 02" : "Step 02 / 02"}</p>
        <span className="flex items-center gap-1.5" aria-hidden="true">
          <i
            className={
              "h-1.5 w-6 rounded-full " + (step === "follow" ? "bg-primary" : "bg-border-hover")
            }
          />
          <i
            className={
              "h-1.5 w-6 rounded-full " + (step === "share" ? "bg-primary" : "bg-border-hover")
            }
          />
        </span>
      </div>

      {step === "follow" ? (
        <>
          <h2 className="text-xl font-bold tracking-tight text-text-primary">
            Follow @blockframelabs on X
          </h2>
          <p className="text-sm leading-6 text-text-secondary">
            Follow the account first so the next free skill and the new cuts reach you.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href={X_PROFILE} target="_blank" rel="noopener noreferrer" className="vf-btn-ghost">
              Open X and follow
            </a>
            <button type="button" className="vf-btn" onClick={() => setStep("share")}>
              I&apos;m following &rarr;
            </button>
          </div>
        </>
      ) : (
        <>
          <h2 className="text-xl font-bold tracking-tight text-text-primary">Share Iris on X</h2>
          <p className="text-sm leading-6 text-text-secondary">
            Post the pre-written tweet so the people who follow you can grab Iris too.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href={shareHref} target="_blank" rel="noopener noreferrer" className="vf-btn-ghost">
              Share on X
            </a>
            <button type="button" className="vf-btn" onClick={finish}>
              I shared it &rarr;
            </button>
          </div>
          <button
            type="button"
            onClick={() => setStep("follow")}
            className="justify-self-start text-xs font-semibold text-text-muted underline decoration-border-hover underline-offset-4 hover:text-text-primary"
          >
            Back
          </button>
        </>
      )}

      <p className="text-xs leading-5 text-text-muted">
        Then enter your email on the next step. We send one confirmation email and the download
        link is inside it.
      </p>
    </section>
  );
}
