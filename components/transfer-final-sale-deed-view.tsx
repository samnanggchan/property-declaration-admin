"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";
import {
  TransferApplication,
  emptyTransferApplication,
  normalizeTransferApplication,
} from "@/lib/transfer-application-types";
import { transferApplicationsApi } from "@/lib/api";
import {
  FinalSaleDeedExtras,
  loadFinalSaleDeedExtras,
  mapTransferApplicationToFinalSaleDeed,
} from "@/lib/transfer-to-final-sale-deed";
import { FinalSaleDeedPrint } from "@/components/final-sale-deed-print";
import { printCleanDocument } from "@/lib/print-service";
import { getUserScopedStorageKey } from "@/lib/user-scoped-storage";

const TRANSFER_DRAFT_STORAGE_KEY = "transfer_application_draft_v1";

function readTransferApplicationDraft(): TransferApplication | null {
  if (typeof window === "undefined") return null;
  const storageKey = getUserScopedStorageKey(TRANSFER_DRAFT_STORAGE_KEY);
  if (!storageKey) return null;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return null;
    return normalizeTransferApplication(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function TransferFinalSaleDeedView() {
  const [appData, setAppData] = useState<TransferApplication>(() =>
    emptyTransferApplication(),
  );
  const [extras, setExtras] = useState<FinalSaleDeedExtras | undefined>(
    undefined,
  );
  const [paperSize, setPaperSize] = useState<"original" | "a4">("original");
  const [fillOnly, setFillOnly] = useState<boolean>(true);

  const syncFromDraft = useCallback(() => {
    setExtras(loadFinalSaleDeedExtras());
    const draft = readTransferApplicationDraft();
    if (draft) {
      setAppData(draft);
      return true;
    }
    return false;
  }, []);

  useEffect(() => {
    let active = true;

    Promise.resolve().then(() => {
      if (!active) return;
      const foundDraft = syncFromDraft();
      if (!foundDraft) {
        transferApplicationsApi
          .list({ page: 1, limit: 1 })
          .then((res) => {
            if (!active || !res?.data?.length) return;
            setAppData(normalizeTransferApplication(res.data[0]));
          })
          .catch(() => {
            // Keep empty fallback when API is unreachable
          });
      }
    });

    return () => {
      active = false;
    };
  }, [syncFromDraft]);

  useEffect(() => {
    const handleRefresh = () => {
      syncFromDraft();
    };
    window.addEventListener("storage", handleRefresh);
    window.addEventListener("focus", handleRefresh);
    return () => {
      window.removeEventListener("storage", handleRefresh);
      window.removeEventListener("focus", handleRefresh);
    };
  }, [syncFromDraft]);

  const deedData = useMemo(
    () => mapTransferApplicationToFinalSaleDeed(appData, extras),
    [appData, extras],
  );

  const handlePrint = () => {
    const isOriginal = paperSize === "original";
    printCleanDocument("printable-document", {
      documentTitle: "លក់ផ្តាច់ (Final Sale Deed)",
      pageSize: isOriginal ? "195mm 297mm" : "A4 portrait",
      ...(isOriginal ? { pageWidth: "195mm", pageHeight: "297mm" } : {}),
      pagePadding: "0",
    });
  };

  return (
    <div className="min-h-screen bg-slate-100/70 py-4 px-3 print:bg-white print:p-0">
      <div className="mx-auto max-w-[900px] mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white/95 px-3 py-2 shadow-sm print:hidden">
        <Link
          href="/transfer-application"
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>កែទិន្នន័យក្នុង Transfer Application</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setPaperSize("original")}
              className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                paperSize === "original"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              195×297 mm
            </button>
            <button
              type="button"
              onClick={() => setPaperSize("a4")}
              className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                paperSize === "a4"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              A4
            </button>
          </div>

          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setFillOnly(false)}
              className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                !fillOnly
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              ពេញលេញ
            </button>
            <button
              type="button"
              onClick={() => setFillOnly(true)}
              className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                fillOnly
                  ? "bg-amber-500 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              បំពេញលើក្រដាសពុម្ព
            </button>
          </div>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>
              បោះពុម្ព ({paperSize === "original" ? "195×297" : "A4"})
            </span>
          </button>
        </div>
      </div>

      <div className="flex justify-center print:block">
        <div
          id="printable-document"
          className="bg-white shadow-sm print:shadow-none"
        >
          <FinalSaleDeedPrint
            data={deedData}
            paperSize={paperSize}
            fillOnly={fillOnly}
          />
        </div>
      </div>
    </div>
  );
}
