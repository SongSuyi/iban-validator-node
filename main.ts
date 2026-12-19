import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';

const tmp = new Uint8Array(128);

function processData(data) {
  let lines = 0;
  for (let i = data.indexOf(10); i !== -1; i = data.indexOf(10, i + 1)) lines++;
  if (data.length && data[data.length - 1] !== 10) lines++;
  const out = Buffer.allocUnsafe(lines * 11 + 16);
  let o = 0;
  let start = 0;
  const n = data.length;
  for (let pos = 0; pos <= n; pos++) {
    if (pos !== n && data[pos] !== 10) continue;
    if (pos === n && start === n) break;
    let end = pos;
    if (end > start && data[end - 1] === 13) end--;
    let c = 0;
    for (let i = start; i < end; i++) {
      let b = data[i];
      if (b === 32) continue;
      if (b >= 97 && b <= 122) b -= 32;
      if (c < 128) tmp[c] = b;
      c++;
    }
    start = pos + 1;
    const hasCC = c >= 2 && tmp[0] >= 65 && tmp[0] <= 90 && tmp[1] >= 65 && tmp[1] <= 90;
    out[o++] = hasCC ? tmp[0] : 88;
    out[o++] = hasCC ? tmp[1] : 88;
    out[o++] = 32;
    let valid = 0;
    if (hasCC && c >= 15 && c <= 34 && tmp[2] >= 48 && tmp[2] <= 57 && tmp[3] >= 48 && tmp[3] <= 57) {
      let rem = 0;
      let ok = 1;
      for (let k = 0; k < c; k++) {
        const b = tmp[k < c - 4 ? k + 4 : k - (c - 4)];
        if (b >= 48 && b <= 57) rem = (rem * 10 + b - 48) % 97;
        else if (b >= 65 && b <= 90) rem = (rem * 100 + b - 55) % 97;
        else { ok = 0; break; }
      }
      valid = ok && rem === 1;
    }
    if (valid) {
      out[o++] = 86; out[o++] = 65; out[o++] = 76; out[o++] = 73; out[o++] = 68;
    } else {
      out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65; out[o++] = 76; out[o++] = 73; out[o++] = 68;
    }
    out[o++] = 10;
  }
  return out.subarray(0, o);
}

let files = null;
try { files = readdirSync('/input'); } catch {}
let handled = false;
if (files) {
  for (const f of files) {
    if (!f.endsWith('.in')) continue;
    if (!handled) { try { mkdirSync('/output', { recursive: true }); } catch {} handled = true; }
    writeFileSync('/output/' + f.slice(0, -3) + '.out', processData(readFileSync('/input/' + f)));
  }
}
if (!handled) process.stdout.write(processData(readFileSync(0)));
