import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';

/**
 * "Hide names": about the screen right now, so in neither the address nor
 * storage. Between the board and its presentation mode it travels in the
 * location state. The browser keeps that state across a reload, so it is
 * taken out of the history entry once read: a reload shows names again.
 */
export function useHiddenNames(): [boolean, (hidden: boolean) => void] {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as { hideNames?: unknown } | null;
  const carried = state?.hideNames === true;
  const [hidden, setHidden] = useState(carried);
  useEffect(() => {
    if (!carried) return;
    const rest = { ...state };
    delete rest.hideNames;
    void navigate(location, { replace: true, state: rest });
  }, [carried, state, location, navigate]);
  return [hidden, setHidden];
}
