import { expect, test } from "vitest";
import { permite } from "./limite";

test("bloquea al pasar el máximo y libera al terminar el periodo", () => {
  expect([1, 2, 3].map((t) => permite("a", 2, 100, t))).toEqual([true, true, false]);
  expect(permite("b", 2, 100, 3)).toBe(true);
  expect(permite("a", 2, 100, 102)).toBe(true);
});
