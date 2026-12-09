import {papers,initial,report,appeal,reset} from "./model.mjs";
import {scenes} from "./scenes.mjs";
import {corpus,selectMessage} from "./remarks.mjs";
const $=id=>document.getElementById(id);
let state=initial(), scene=0, remarkIndex=0, reportCount=0;
function showRemark(){const category=$("remark-category").value;const count=corpus[category].length;$("remark-output").textContent=selectMessage(category,remarkIndex);$("remark-counter").textContent="Statement "+(remarkIndex%count+1)+" of "+count+" · Imaginary department";}
$("remark-category").addEventListener("change",()=>{remarkIndex=0;showRemark();});
$("remark-next").addEventListener("click",()=>{const count=corpus[$("remark-category").value].length;remarkIndex=(remarkIndex+1)%count;showRemark();});
$("remark-reset").addEventListener("click",()=>{$("remark-category").value="executive";remarkIndex=0;showRemark();});
function render(){
  $("visible").textContent=state.hidden?"0":String(papers.length);
  $("removed").textContent=state.hidden?String(papers.length):"0";
  $("appeals").textContent=String(state.appeals);
  $("appeal").disabled=!state.hidden;
  $("papers").replaceChildren();
  if(state.hidden){
    const p=document.createElement("p");p.textContent="No fictional records visible. Your operational absence has been optimised."; $("papers").append(p);
  }else for(const [id,title,category] of papers){
    const row=document.createElement("div");row.className="paper";
    const info=document.createElement("div"), name=document.createElement("strong"), sub=document.createElement("small"), btn=document.createElement("button");
    name.textContent=title;sub.textContent=id+" · "+category;info.append(name,sub);
    btn.textContent="Report™";btn.setAttribute("aria-label","Simulate report of "+title);
    btn.addEventListener("click",()=>{state=report(state,id);reportCount=(reportCount+1)%corpus.support.length;render();$("appeal").focus();});
    row.append(info,btn);$("papers").append(row);
  }
  $("receipt-remark").textContent=state.hidden?(state.appeals?selectMessage("appeal",state.appeals-1):selectMessage("support",(reportCount+corpus.support.length-1)%corpus.support.length)):"Courtesy layer standing by.";
  $("receipt").textContent=state.hidden?"SIM-"+state.receipt+" · Scope: all invented publications. Reason: committee pending. Attribution: not recorded. "+(state.appeals?"Appeal "+state.appeals+": please submit the unavailable evidence.":"Appeals sold separately (figuratively)."):"Awaiting imaginary report.";
}
function showScene(){const [title,visual,caption]=scenes[scene];$("scene-number").textContent=(scene+1)+" / "+scenes.length;$("scene-title").textContent=title;$("scene-visual").textContent=visual;$("scene-text").textContent=caption;$("previous").disabled=scene===0;$("next").disabled=scene===scenes.length-1;}
$("appeal").addEventListener("click",()=>{state=appeal(state);render();});
$("restore").addEventListener("click",()=>{state=reset();render();});
$("previous").addEventListener("click",()=>{if(scene>0)scene--;showScene();});
$("next").addEventListener("click",()=>{if(scene<scenes.length-1)scene++;showScene();});
$("restart").addEventListener("click",()=>{scene=0;showScene();});
render();showScene();showRemark();
