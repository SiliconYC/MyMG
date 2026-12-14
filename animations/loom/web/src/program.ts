export const columns=12, rows=8, total=columns*rows;

// One instruction per beat. In the night pass each group of 12 GPU
// threads takes four paths, and only matching lanes write on a beat.
export function stepFor(index:number, gpu:boolean, night:boolean) {
  if (!gpu) return Math.floor(index/4);
  const row=Math.floor(index/columns);
  return night ? 4*row+index%4 : row;
}

export function weave(second:number) {
  const night=second>=12;
  // Slow the first four divergent instructions down to show the mask.
  const elapsed=second-13;
  const beat=night ? Math.max(0,elapsed<3.64 ? elapsed/.91 : 4+(elapsed-3.64)/.255)
    : Math.max(0,(second-3.2)/.29);
  return {night,beat};
}

export function completed(beat:number,gpu:boolean,night:boolean) {
  return Math.min(total,Math.floor(beat)*(gpu?(night?3:columns):4));
}
