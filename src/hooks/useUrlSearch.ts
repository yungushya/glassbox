import { useSyncExternalStore } from 'react';

const URL_CHANGE_EVENT = 'glassbox:urlchange';

const subscribe = (onChange: () => void) => {
  window.addEventListener('popstate', onChange);
  window.addEventListener(URL_CHANGE_EVENT, onChange);

  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(URL_CHANGE_EVENT, onChange);
  };
};

const getSnapshot = () => window.location.search;

const getServerSnapshot = () => '';

export const replaceUrlSearch = (search: string) => {
  if (search === window.location.search) return;

  window.history.replaceState(
    window.history.state,
    '',
    `${window.location.pathname}${search}${window.location.hash}`
  );
  window.dispatchEvent(new Event(URL_CHANGE_EVENT));
};

export const useUrlSearch = () =>
  useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
