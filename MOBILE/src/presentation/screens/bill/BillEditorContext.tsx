// Bill editor state shared by the four step screens (flows/SPL.md §0). The draft is autosaved to the
// single bill_draft slot ~500 ms after the last change and at once when the app goes to the background
// (HO-0062). Leaving never asks; re-entry offers Continue / Discard.
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState } from 'react-native';
import {
  discardDraft,
  loadDraft,
  newDraft,
  saveDraft,
} from '../../../application/bills';
import type { BillEditorDraft } from '../../../domain/bill/editor';
import type { Person } from '../../../domain/people/person';
import { useFormat } from '../../format/useFormat';
import { useI18n } from '../../i18n';
import { useSession } from '../../session';

export const AUTOSAVE_MS = 500;

interface BillEditor {
  draft: BillEditorDraft | null;
  /** Saved live people (B7 suggestions and matching), loaded with the draft. */
  saved: readonly Person[];
  update(fn: (d: BillEditorDraft) => BillEditorDraft): void;
  /** The draft in memory, else the stored one (continue), else a new one. */
  ensure(): Promise<BillEditorDraft>;
  /** Discards any stored draft and starts a new one. */
  startNew(): Promise<void>;
  discard(): Promise<void>;
  /** After confirm: drop the in-memory draft and cancel a pending autosave (the confirm cleared the slot). */
  close(): void;
  savedOnce: boolean;
}

const Ctx = createContext<BillEditor | null>(null);

export function BillEditorProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { services, prefs } = useSession();
  const { t } = useI18n();
  const f = useFormat();
  const [draft, setDraft] = useState<BillEditorDraft | null>(null);
  const [saved, setSaved] = useState<readonly Person[]>([]);
  const [savedOnce, setSavedOnce] = useState(false);
  const pending = useRef<BillEditorDraft | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const current = useRef<BillEditorDraft | null>(null);
  current.current = draft;

  const flush = useCallback(() => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    const d = pending.current;
    pending.current = null;
    if (d) {
      // A failed autosave keeps the in-memory draft; the next change retries.
      saveDraft(services, d).then(
        () => setSavedOnce(true),
        () => undefined,
      );
    }
  }, [services]);

  useEffect(() => {
    const sub = AppState.addEventListener(
      'change',
      s => s !== 'active' && flush(),
    );
    return () => {
      sub.remove();
      flush();
    };
  }, [flush]);

  const update = useCallback(
    (fn: (d: BillEditorDraft) => BillEditorDraft) => {
      const cur = current.current;
      if (!cur) {
        return;
      }
      const next = fn(cur);
      current.current = next;
      setDraft(next);
      pending.current = next;
      if (timer.current) {
        clearTimeout(timer.current);
      }
      timer.current = setTimeout(flush, AUTOSAVE_MS);
    },
    [flush],
  );

  const create = useCallback(
    () =>
      newDraft(services, {
        currency: prefs.baseCurrency ?? 'USD',
        today: f.today(),
        timeZone: f.timeZone,
        meName: t('common.me'),
      }),
    [services, prefs.baseCurrency, f, t],
  );

  const adopt = useCallback(
    async (d: BillEditorDraft) => {
      setSaved(await services.repos.people.listLive());
      current.current = d;
      setDraft(d);
      return d;
    },
    [services],
  );

  const value = useMemo<BillEditor>(
    () => ({
      draft,
      saved,
      savedOnce,
      update,
      async ensure() {
        return (
          current.current ??
          adopt((await loadDraft(services)) ?? (await create()))
        );
      },
      async startNew() {
        pending.current = null;
        await discardDraft(services);
        await adopt(await create());
      },
      async discard() {
        pending.current = null;
        current.current = null;
        setDraft(null);
        await discardDraft(services);
      },
      close() {
        if (timer.current) {
          clearTimeout(timer.current);
        }
        pending.current = null;
        current.current = null;
        setDraft(null);
        setSavedOnce(false);
      },
    }),
    [draft, saved, savedOnce, update, adopt, create, services],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useBillEditor(): BillEditor {
  const e = useContext(Ctx);
  if (!e) {
    throw new Error('NO_BILL_EDITOR');
  }
  return e;
}
