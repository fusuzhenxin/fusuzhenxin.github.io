(function(){var NOTE="站长可以顺便提供几个本站兑换码（选填），审核后用于 Pulse 的福利活动（抽奖等）。提供与否不影响排名、评分和收录速度。";
var IN="display:block;width:100%;height:36px;margin-top:4px;padding:0 8px;border:1px solid #d4d4d8;border-radius:6px;box-sizing:border-box;background:transparent;color:inherit";
function box(){var f=document.querySelector('form[data-ev-pos="submit_form"]');if(!f||document.getElementById("wf-box"))return;
var d=document.createElement("details");d.id="wf-box";d.style.cssText="padding:12px;border:1px dashed #d4d4d8;border-radius:8px;font-size:14px";
d.innerHTML='<summary style="cursor:pointer;font-weight:500">站长福利码（选填）</summary><p style="margin:8px 0">'+NOTE.replace(/[&<>]/g,"")+'只有「我是站长 / 运营者」提交时才会收录。</p>'
+'<label style="display:block;margin-bottom:8px">兑换码（每行一个，最多 20 个）<textarea id="wf-codes" rows="4" autocomplete="off" spellcheck="false" style="'+IN+';height:96px;padding:6px 8px;font-family:ui-monospace,Menlo,Consolas,monospace"></textarea></label>'
+'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px">'
+'<label>每个面额<input id="wf-face" inputmode="decimal" placeholder="例如 5" style="'+IN+'"></label>'
+'<label>单位<select id="wf-unit" style="'+IN+'"><option>USD</option><option>CNY</option><option>次</option></select></label>'
+'<label>有效期至（选填）<input id="wf-exp" type="date" style="'+IN+'"></label>'
+'<label>适用分组（选填）<input id="wf-grp" maxlength="40" style="'+IN+'"></label></div>';
var ag=f.querySelector('input[type="checkbox"]');var at=ag?ag.closest("label"):null;(at&&at.parentNode===f?f.insertBefore(d,at):f.appendChild(d))}
function v(id){var e=document.getElementById(id);return e?e.value:""}
var of=window.fetch;window.fetch=function(u,o){if(u==="/api/pub/submit"&&o&&typeof o.body==="string"){try{var j=JSON.parse(o.body);var c=v("wf-codes").trim();if(j.kind==="site"&&c){j.welfare={codes:c,face:v("wf-face"),unit:v("wf-unit"),expires:v("wf-exp"),grp:v("wf-grp")};o=Object.assign({},o,{body:JSON.stringify(j)})}}catch(e){}
return of.call(this,u,o).then(function(r){r.clone().json().then(function(x){if(x&&x.ok&&x.code==="received"){var e=document.getElementById("wf-codes");if(e)e.value=""}},function(){});return r})}
return of.apply(this,arguments)};
new MutationObserver(box).observe(document.documentElement,{childList:true,subtree:true});box()})();