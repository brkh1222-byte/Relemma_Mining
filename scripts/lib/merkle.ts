import { StandardMerkleTree } from "@openzeppelin/merkle-tree";
import { join } from "node:path";
import { ROOT, writeAbs } from "./files.js";

/** Build a tree, save its dump to data/trees/<name>.json, return the root. */
export function tree(name: string, rows: string[][], types: string[]) {
  const t = StandardMerkleTree.of(rows, types);
  writeAbs(join(ROOT, "data/trees", `${name}.json`), JSON.stringify(t.dump()));
  return t.root as `0x${string}`;
}
