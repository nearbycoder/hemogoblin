// Runs core/sculpt.blood off the main thread and hands back vertex and index arrays, one model at a time.
export function sculptAll(module, coarse, each) {
  const e = new WebAssembly.Instance(module, {}).exports; e.__wasm_call_ctors?.();
  const NV = 30000, NI = 200000, v = e.blood_alloc(NV * 52, 16) >>> 0, ix = e.blood_alloc(NI * 4, 16) >>> 0;
  for (const m of [0, 1, 2, 7, 3, 4, 5, 6, 8, 9]) {
    const r = BigInt.asUintN(64, e.hg_sculpt(m, coarse, v, NV * 13, ix, NI)), n = Number(r & 0xffffffffn), k = Number(r >> 32n);
    each(m, new Float32Array(e.memory.buffer, v, n * 13).slice(), new Uint32Array(e.memory.buffer, ix, k).slice());
  }
}
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) onmessage = q => { sculptAll(q.data.module, q.data.coarse, (m, v, ix) => postMessage({ m, v, ix }, [v.buffer, ix.buffer])); postMessage({ done: 1 }); };
