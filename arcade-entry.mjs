import {unlockStep} from "./arcade/unlock.mjs";
const button=document.getElementById("core-secret"), status=document.getElementById("core-secret-status");
let count=0;
button.addEventListener("click",()=>{
  count=unlockStep(count);
  status.textContent=count===7?"Recreation portal unlocked.":"Decorative inspection "+count+" of 7.";
  if(count===7){button.disabled=true;location.assign(new URL("./arcade/",location.href).href);}
});

// A browser history-cache restoration is a fresh opportunity to enter the arcade.
window.addEventListener("pageshow",event=>{if(event.persisted){count=0;button.disabled=false;status.textContent="";}});
