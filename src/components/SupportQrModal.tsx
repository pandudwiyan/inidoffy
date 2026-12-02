import { useEffect, useState, useRef } from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import QRCode from "qrcode";
import { QrCode } from "lucide-react";

interface SupportQrModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// QRIS payload (GoPay / Tokyo Family) — decoded from the original QR image.
const QRIS_PAYLOAD =
  "00020101021126610014COM.GO-JEK.WWW01189360091437135930880210G7135930880303UMI51440014ID.CO.QRIS.WWW0215ID10264740880550303UMI5204581253033605802ID5912Tokyo Family6006CIAMIS61054638562070703A016304DAA8";

export function SupportQrModal({ isOpen, onClose }: SupportQrModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [qrError, setQrError] = useState<boolean>(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const rawTiltX = useMotionValue(0);
  const rawTiltY = useMotionValue(0);
  const glareX = useMotionValue(35);
  const glareY = useMotionValue(25);

  const tiltX = useSpring(rawTiltX, { stiffness: 220, damping: 22 });
  const tiltY = useSpring(rawTiltY, { stiffness: 220, damping: 22 });
  const smoothGlareX = useSpring(glareX, { stiffness: 200, damping: 24 });
  const smoothGlareY = useSpring(glareY, { stiffness: 200, damping: 24 });

  const specularGradient = useMotionTemplate`radial-gradient(circle at ${smoothGlareX}% ${smoothGlareY}%, rgba(255, 255, 255, 0.42) 0%, rgba(165, 243, 252, 0.14) 26%, transparent 60%)`;

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(QRIS_PAYLOAD, {
      width: 512,
      margin: 2,
      errorCorrectionLevel: "M",
      color: {
        dark: "#09090b",
        light: "#ffffff",
      },
    })
      .then((url) => {
        if (active) {
          setQrDataUrl(url);
          setQrError(false);
        }
      })
      .catch(() => {
        if (active) {
          setQrError(true);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      rawTiltX.set(0);
      rawTiltY.set(0);
      glareX.set(35);
      glareY.set(25);
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, rawTiltX, rawTiltY, glareX, glareY]);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;

    const clampedX = Math.max(0, Math.min(1, px));
    const clampedY = Math.max(0, Math.min(1, py));

    rawTiltX.set((0.5 - clampedY) * 20);
    rawTiltY.set((clampedX - 0.5) * 20);
    glareX.set(clampedX * 100);
    glareY.set(clampedY * 100);
  };

  const handlePointerLeave = () => {
    rawTiltX.set(0);
    rawTiltY.set(0);
    glareX.set(35);
    glareY.set(25);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="support-qr-title"
          aria-label="Support Me — tap anywhere to close"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-black/65 backdrop-blur-md [perspective:1400px] cursor-pointer"
        >
          {/* 3D Entrance Wrapper — clicks bubble up so tapping anywhere closes */}
          <motion.div
            initial={
              shouldReduceMotion
                ? { opacity: 0, scale: 0.96 }
                : {
                    opacity: 0,
                    scale: 0.35,
                    rotateX: 44,
                    rotateY: -22,
                    rotateZ: -6,
                    z: -320,
                    y: 72,
                  }
            }
            animate={
              shouldReduceMotion
                ? { opacity: 1, scale: 1 }
                : {
                    opacity: 1,
                    scale: 1,
                    rotateX: 0,
                    rotateY: 0,
                    rotateZ: 0,
                    z: 0,
                    y: 0,
                  }
            }
            exit={
              shouldReduceMotion
                ? { opacity: 0, scale: 0.96 }
                : {
                    opacity: 0,
                    scale: 0.55,
                    rotateX: -28,
                    rotateY: 18,
                    z: -220,
                    y: 40,
                  }
            }
            transition={{
              type: "spring",
              stiffness: 205,
              damping: 19,
              mass: 0.9,
            }}
            className="relative w-full max-w-[360px]"
            style={{ transformStyle: "preserve-3d" }}
          >
            {/* Interactive 3D Tilt Vessel */}
            <motion.div
              ref={cardRef}
              onPointerMove={handlePointerMove}
              onPointerLeave={handlePointerLeave}
              style={{
                rotateX: shouldReduceMotion ? 0 : tiltX,
                rotateY: shouldReduceMotion ? 0 : tiltY,
                transformStyle: "preserve-3d",
              }}
              className="relative rounded-[2.25rem] p-6 liquid-glass-shell backdrop-blur-2xl backdrop-saturate-150 select-none"
            >
              {/* Deep Refracting Caustic Blobs Behind Glass */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 -z-10 overflow-hidden rounded-[2.5rem] opacity-75"
                style={{ transform: "translateZ(-32px)" }}
              >
                <div className="liquid-blob absolute -top-10 -left-8 h-40 w-40 rounded-full bg-cyan-400/30 blur-2xl" />
                <div
                  className="liquid-blob absolute -bottom-12 -right-8 h-44 w-44 rounded-full bg-purple-500/30 blur-2xl"
                  style={{ animationDelay: "-5s" }}
                />
              </div>

              {/* Liquid Glass Prismatic Rim */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[2.25rem] p-[1.5px] liquid-glass-rim opacity-80"
              />

              {/* Dynamic Pointer Specular Highlight */}
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[2.25rem]"
                style={{ background: specularGradient }}
              />

              {/* Header */}
              <div
                className="relative mb-5 text-center"
                style={{ transform: "translateZ(32px)" }}
              >
                <h2
                  id="support-qr-title"
                  className="text-2xl font-bold tracking-wide text-white drop-shadow-[0_2px_10px_rgba(255,255,255,0.25)]"
                >
                  Support Me
                </h2>
                <p className="text-xs text-cyan-100/70 mt-0.5">
                  Scan QRIS · GoPay, DANA, OVO, m-banking
                </p>
              </div>

              {/* Elevated 3D Liquid Glass QR Frame */}
              <div
                className="relative mx-auto w-full aspect-square max-w-[260px] rounded-[1.75rem] p-3.5 bg-white/[0.12] backdrop-blur-xl border border-white/35 shadow-[inset_0_2px_4px_rgba(255,255,255,0.55),inset_0_-4px_12px_rgba(56,189,248,0.2),0_20px_40px_rgba(0,0,0,0.45)]"
                style={{
                  transform: "translateZ(42px)",
                  transformStyle: "preserve-3d",
                }}
              >
                {/* Floating 3D Liquid Glass Droplets */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2.5 -left-2.5 h-6 w-6 rounded-full bg-white/25 backdrop-blur-md border border-white/60 shadow-[inset_1px_2px_3px_rgba(255,255,255,0.9),0_6px_14px_rgba(0,0,0,0.35)]"
                  style={{ transform: "translateZ(26px)" }}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-2 -right-2 h-4 w-4 rounded-full bg-cyan-200/30 backdrop-blur-md border border-white/60 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.9),0_4px_10px_rgba(0,0,0,0.35)]"
                  style={{ transform: "translateZ(30px)" }}
                />

                {/* QR Surface */}
                <div className="relative w-full h-full rounded-[1.15rem] bg-white/95 p-3 overflow-hidden flex items-center justify-center shadow-[inset_0_0_0_1px_rgba(255,255,255,0.9),0_8px_20px_rgba(0,0,0,0.25)]">
                  {qrDataUrl && !qrError ? (
                    <img
                      src={qrDataUrl}
                      alt="QRIS Support Me"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain rounded-lg"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-2 text-zinc-700">
                      <QrCode size={64} strokeWidth={1.6} />
                      <span className="text-xs font-medium">QRIS</span>
                    </div>
                  )}

                  {/* Curved Glass Lens Sheen Over QR */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden rounded-[1.15rem]"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-white/35 via-transparent to-cyan-200/20" />
                    <div className="liquid-sheen-sweep absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent" />
                  </div>
                </div>
              </div>

              {/* Hint (no buttons — tap anywhere to close) */}
              <p
                className="relative mt-6 text-center text-[11px] tracking-[0.2em] uppercase text-white/50"
                style={{ transform: "translateZ(32px)" }}
              >
                Tap anywhere to close
              </p>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
