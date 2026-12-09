// Page-local activation counter; no timer, storage or external action.
export function unlockStep(count){if(!Number.isInteger(count)||count<0||count>7)throw new RangeError("invalid activation count");return Math.min(count+1,7);}
