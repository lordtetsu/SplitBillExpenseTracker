import {useCallback, useEffect, useRef, useState} from 'react';
import {useSession} from './session';

export type LiveState<T> =
  | {status: 'loading'; data?: undefined}
  | {status: 'error'; data?: undefined}
  | {status: 'ready'; data: T};

/**
 * Reads through a use case and re-reads after every commit that touched one of `tables`
 * (UnitOfWork.subscribe), so a saved row shows without refresh (QA A6). `load` must be memoised.
 */
export function useLiveQuery<T>(load: () => Promise<T>, tables: readonly string[]): LiveState<T> & {retry: () => void} {
  const {uow} = useSession().services;
  const [state, setState] = useState<LiveState<T>>({status: 'loading'});
  const seq = useRef(0);
  const tableKey = tables.join(',');

  const run = useCallback(() => {
    const mine = ++seq.current;
    load().then(
      data => mine === seq.current && setState({status: 'ready', data}),
      () => mine === seq.current && setState({status: 'error'}),
    );
  }, [load]);

  useEffect(() => {
    const counter = seq; // bumping it on cleanup drops reads still in flight
    run();
    const watched = new Set(tableKey.split(','));
    const unsubscribe = uow.subscribe(touched => {
      if ([...touched].some(t => watched.has(t))) {
        run();
      }
    });
    return () => {
      counter.current++;
      unsubscribe();
    };
  }, [run, uow, tableKey]);

  const retry = useCallback(() => {
    setState({status: 'loading'});
    run();
  }, [run]);
  return {...state, retry};
}

/** True once `on` has stayed true for `ms` (skeletons appear after 300 ms, README §2). */
export function useDelayed(on: boolean, ms = 300): boolean {
  const [late, setLate] = useState(false);
  useEffect(() => {
    if (!on) {
      setLate(false);
      return;
    }
    const timer = setTimeout(() => setLate(true), ms);
    return () => clearTimeout(timer);
  }, [on, ms]);
  return late;
}
