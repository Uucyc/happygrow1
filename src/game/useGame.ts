import { useEffect, useReducer, useState } from "react";
import { loadInitial, reducer, saveGame, TICK_MS, type Action, type GameState } from "./engine";

export interface GameApi {
  state: GameState;
  dispatch: React.Dispatch<Action>;
}

export function useGame(): GameApi {
  const [state, dispatch] = useReducer(reducer, undefined, loadInitial);

  useEffect(() => {
    const id = window.setInterval(() => dispatch({ type: "tick" }), TICK_MS);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    saveGame(state);
  }, [state]);

  return { state, dispatch };
}

/** Eases a displayed number toward its target (coins, etc.) */
export function useCountUp(target: number, stepDiv = 5): number {
  const [value, setValue] = useState(target);
  useEffect(() => {
    if (value === target) return;
    const id = window.setInterval(() => {
      setValue((v) => {
        const d = target - v;
        if (Math.abs(d) <= 1) {
          window.clearInterval(id);
          return target;
        }
        return v + Math.sign(d) * Math.max(1, Math.ceil(Math.abs(d) / stepDiv));
      });
    }, 40);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);
  return value;
}
