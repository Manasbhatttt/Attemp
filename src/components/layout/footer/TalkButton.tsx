"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Copy } from "lucide-react";
import Magnet from "@/components/reactbits/Magnet";
import { profile } from "@/content";

// The footer's call to action: open a mail draft, or copy the address with a little 済 ("done") stamp.
export default function TalkButton() {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be blocked (permissions, insecure origin); the mail client is the fallback.
      window.location.href = `mailto:${profile.email}`;
    }
  };

  return (
    <div className="relative flex items-stretch shadow-[0_10px_0_-2px_rgb(0_0_0/0.35)]">
      <Magnet padding={40} magnetStrength={4}>
        <a href={`mailto:${profile.email}`} className="flex items-center gap-2 bg-blood px-6 py-4 font-display text-base text-paper uppercase transition-colors hover:bg-hot md:px-8 md:text-lg" data-cursor="Write">
          Let&apos;s talk <ArrowUpRight className="size-5" />
        </a>
      </Magnet>
      <button
        type="button"
        onClick={copyEmail}
        className="grid w-14 place-items-center border-l border-night/30 bg-paper text-night transition-colors hover:bg-hot hover:text-paper"
        aria-label={`Copy ${profile.email}`}
        data-cursor="Copy"
      >
        <Copy className="size-4" />
      </button>
      <AnimatePresence>
        {copied && (
          <motion.span
            role="status"
            initial={{ opacity: 0, scale: 2.2, rotate: -20 }}
            animate={{ opacity: 1, scale: 1, rotate: -8 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ type: "spring", stiffness: 500, damping: 18 }}
            className="seal absolute -top-12 -right-6 gap-0.5 px-3 py-2 text-xs"
          >
            <span className="font-brush text-xl">済</span>
            Copied
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
