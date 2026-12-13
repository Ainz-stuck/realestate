"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { usePortal } from "@/components/portal-provider";
import { MagneticButton, MagneticLink, SPRING_EASE } from "@/components/luxury-primitives";
import { Heart, Scales, X } from "@/components/portal-icons";

export function ShortlistCompareUI() {
  const router = useRouter();
  const {
    properties,
    savedSlugs,
    toggleSaved,
    compareSlugs,
    toggleCompare,
    clearCompare,
    shortlistOpen,
    setShortlistOpen,
    compareOpen,
    setCompareOpen,
    setSelectedPropertySlug,
  } = usePortal();

  const savedProperties = properties.filter((p) => savedSlugs.includes(p.slug));
  const comparedProperties = properties.filter((p) => compareSlugs.includes(p.slug));

  const handleReserve = (slug: string) => {
    setSelectedPropertySlug(slug);
    setShortlistOpen(false);
    setCompareOpen(false);
    router.push("/reservations");
  };

  useEffect(() => {
    if (!shortlistOpen && !compareOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (compareOpen) setCompareOpen(false);
        else setShortlistOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [shortlistOpen, compareOpen, setShortlistOpen, setCompareOpen]);

  return (
    <>
      {/* Shortlist Slide-Over Drawer */}
      <AnimatePresence>
        {shortlistOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShortlistOpen(false)}
              className="fixed inset-0 bg-[#0e131b]/55 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.45, ease: [0.32, 0.72, 0, 1] }}
              aria-label="Saved properties shortlist"
              className="relative z-10 w-full max-w-[440px] h-full bg-[#fdfbf7] shadow-2xl flex flex-col"
            >
              <div className="px-6 py-5 border-b border-[#151b26]/[0.08] flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Heart size={18} weight="fill" className="text-[#b5945b]" />
                  <h2 className="font-display text-[24px] text-[#151b26]">
                    Saved Shortlist ({savedProperties.length})
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close shortlist"
                  onClick={() => setShortlistOpen(false)}
                  className="w-9 h-9 rounded-full bg-[#151b26]/[0.05] hover:bg-[#151b26]/[0.1] flex items-center justify-center text-[#151b26] cursor-pointer"
                >
                  <X size={16} weight="light" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {savedProperties.length === 0 ? (
                  <div className="rounded-3xl bg-white ring-1 ring-[#151b26]/[0.07] p-8 text-center">
                    <Heart
                      size={28}
                      weight="light"
                      className="text-[#b5945b] mx-auto mb-3"
                    />
                    <p className="font-display text-[22px] text-[#151b26] mb-1.5">
                      Your shortlist is empty
                    </p>
                    <p className="text-[13px] text-[#5b6472] mb-6">
                      Tap the heart on any residence to save it here and compare options side by side.
                    </p>
                    <MagneticLink
                      href="/properties"
                      variant="primary"
                      onClick={() => setShortlistOpen(false)}
                    >
                      Browse Properties
                    </MagneticLink>
                  </div>
                ) : (
                  savedProperties.map((prop) => {
                    const isCompared = compareSlugs.includes(prop.slug);
                    return (
                      <div
                        key={prop.slug}
                        className="rounded-2xl bg-white ring-1 ring-[#151b26]/[0.08] p-3.5 flex gap-3.5"
                      >
                        <img
                          src={prop.catalogImage}
                          alt={prop.name}
                          className="w-24 h-24 rounded-xl object-cover shrink-0"
                        />
                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                href={`/properties/${prop.slug}`}
                                onClick={() => setShortlistOpen(false)}
                                className="font-display text-[20px] leading-tight text-[#151b26] hover:text-[#785921] truncate"
                              >
                                {prop.name}
                              </Link>
                              <button
                                type="button"
                                aria-label={`Remove ${prop.name} from shortlist`}
                                onClick={() => toggleSaved(prop.slug)}
                                className="text-[#5b6472] hover:text-[#151b26] p-1 cursor-pointer"
                              >
                                <X size={14} weight="light" />
                              </button>
                            </div>
                            <p className="text-[11px] text-[#5b6472] truncate">
                              {prop.location}
                            </p>
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-2">
                            <span className="font-price text-[15px] text-[#151b26]">
                              {prop.startingPrice}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => toggleCompare(prop.slug)}
                                className={`rounded-full px-2.5 py-1 text-[11px] font-medium cursor-pointer ${SPRING_EASE} ${
                                  isCompared
                                    ? "bg-[#151b26] text-white"
                                    : "bg-[#f8f4ec] text-[#785921] hover:bg-[#efe6d4]"
                                }`}
                              >
                                {isCompared ? "Comparing" : "Compare"}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleReserve(prop.slug)}
                                className="rounded-full bg-[#151b26]/[0.06] hover:bg-[#151b26] hover:text-white px-2.5 py-1 text-[11px] font-medium text-[#151b26] cursor-pointer"
                              >
                                Reserve
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {compareSlugs.length >= 2 && (
                <div className="p-5 border-t border-[#151b26]/[0.08] bg-white">
                  <MagneticButton
                    type="button"
                    variant="gold"
                    className="w-full"
                    onClick={() => {
                      setShortlistOpen(false);
                      setCompareOpen(true);
                    }}
                  >
                    Compare {compareSlugs.length} Properties
                  </MagneticButton>
                </div>
              )}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Floating Compare Tray */}
      <AnimatePresence>
        {compareSlugs.length > 0 && !compareOpen && !shortlistOpen && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 px-4 w-full max-w-max no-print"
          >
            <div className="rounded-full bg-[#151b26] text-white shadow-[0_24px_60px_-15px_rgba(14,19,27,0.55)] ring-1 ring-white/15 pl-5 pr-2 py-2 flex items-center gap-4">
              <div className="flex items-center gap-2 text-[12px]">
                <Scales size={16} weight="light" className="text-[#d4bc8b]" />
                <span>
                  Compare ({compareSlugs.length}/3)
                </span>
              </div>
              <button
                type="button"
                onClick={clearCompare}
                className="text-[11px] text-white/65 hover:text-white cursor-pointer"
              >
                Clear
              </button>
              <button
                type="button"
                disabled={compareSlugs.length < 2}
                onClick={() => setCompareOpen(true)}
                className="rounded-full bg-[#b5945b] hover:bg-[#a3834c] disabled:opacity-45 px-4 py-1.5 text-[12px] font-medium text-white cursor-pointer"
              >
                Open Table
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Side-by-Side Comparison Modal */}
      <AnimatePresence>
        {compareOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCompareOpen(false)}
              className="fixed inset-0 bg-[#0e131b]/70 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
              role="dialog"
              aria-modal="true"
              aria-label="Property comparison"
              className="relative z-10 w-full max-w-[1040px] max-h-[88dvh] overflow-y-auto rounded-[2rem] bg-[#fdfbf7] p-6 sm:p-8 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="font-display text-[32px] leading-tight text-[#151b26]">
                    Side-by-Side <span className="italic text-[#785921]">Comparison</span>
                  </h2>
                  <p className="text-[13px] text-[#5b6472]">
                    Indicative guide specs across your selected Megaworld properties.
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close comparison"
                  onClick={() => setCompareOpen(false)}
                  className="w-10 h-10 rounded-full bg-[#151b26]/[0.06] hover:bg-[#151b26]/[0.12] flex items-center justify-center text-[#151b26] cursor-pointer"
                >
                  <X size={18} weight="light" />
                </button>
              </div>

              {comparedProperties.length < 2 ? (
                <div className="rounded-2xl bg-white p-10 text-center">
                  <p className="text-[14px] text-[#5b6472]">
                    Select at least 2 properties to compare side by side.
                  </p>
                </div>
              ) : (
                <div
                  className={`grid grid-cols-1 gap-5 ${
                    comparedProperties.length === 2
                      ? "md:grid-cols-2"
                      : "md:grid-cols-3"
                  }`}
                >
                  {comparedProperties.map((prop) => (
                    <div
                      key={prop.slug}
                      className="rounded-3xl bg-white ring-1 ring-[#151b26]/[0.08] overflow-hidden flex flex-col"
                    >
                      <div className="relative h-44">
                        <img
                          src={prop.catalogImage}
                          alt={prop.name}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          aria-label={`Remove ${prop.name} from comparison`}
                          onClick={() => toggleCompare(prop.slug)}
                          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 text-[#151b26] flex items-center justify-center cursor-pointer"
                        >
                          <X size={14} weight="light" />
                        </button>
                      </div>

                      <div className="p-5 flex-1 flex flex-col">
                        <p className="text-[11px] uppercase tracking-[0.16em] text-[#785921] mb-1">
                          {prop.cityTag}
                        </p>
                        <h3 className="font-display text-[24px] leading-tight text-[#151b26] mb-3">
                          {prop.name}
                        </h3>
                        <p className="font-price text-[22px] text-[#151b26] mb-4">
                          {prop.startingPrice}
                        </p>

                        <dl className="space-y-2.5 text-[12px] border-t border-[#151b26]/[0.07] pt-4 mb-5 flex-1">
                          <div className="flex justify-between gap-2">
                            <dt className="text-[#5b6472]">Type</dt>
                            <dd className="font-medium text-[#151b26]">{prop.type}</dd>
                          </div>
                          <div className="flex justify-between gap-2">
                            <dt className="text-[#5b6472]">Status</dt>
                            <dd className="font-medium text-[#151b26]">{prop.status}</dd>
                          </div>
                          <div className="flex justify-between gap-2">
                            <dt className="text-[#5b6472]">Configuration</dt>
                            <dd className="font-medium text-[#151b26]">{prop.unitsRange}</dd>
                          </div>
                          <div className="flex justify-between gap-2">
                            <dt className="text-[#5b6472]">Area</dt>
                            <dd className="font-medium text-[#151b26]">{prop.areaRange}</dd>
                          </div>
                          <div className="flex justify-between gap-2">
                            <dt className="text-[#5b6472]">Highlight</dt>
                            <dd className="font-medium text-[#151b26]">{prop.highlight}</dd>
                          </div>
                          <div className="pt-2 border-t border-[#151b26]/[0.05]">
                            <dt className="text-[#5b6472] mb-1.5">Key Amenities</dt>
                            <dd className="flex flex-wrap gap-1.5">
                              {prop.amenities.slice(0, 4).map((a) => (
                                <span
                                  key={a.name}
                                  className="rounded-full bg-[#f8f4ec] px-2.5 py-0.5 text-[11px] text-[#151b26]"
                                >
                                  {a.name}
                                </span>
                              ))}
                            </dd>
                          </div>
                        </dl>

                        <div className="grid grid-cols-2 gap-2">
                          <MagneticLink
                            href={`/properties/${prop.slug}`}
                            variant="outline"
                            onClick={() => setCompareOpen(false)}
                          >
                            View Details
                          </MagneticLink>
                          <MagneticButton
                            type="button"
                            variant="primary"
                            onClick={() => handleReserve(prop.slug)}
                          >
                            Reserve Unit
                          </MagneticButton>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
