// The server sends every page complete. If one script file then fails to load, React replaces the
// whole page with an error screen, and a search engine that renders the page reads only that.
// This inline script keeps a copy of the page as the server sent it and puts it back if that
// happens. It is inline on purpose: a separate file could fail to load too.
// It stops watching at the first tap or key press, so errors during real use still show.
export const PAGE_ERROR_ATTRIBUTE = "data-page-error";
export const pageGuardScript = `(function(){
var d=document,main=d.getElementById("main");
if(!main||main.hasAttribute("${PAGE_ERROR_ATTRIBUTE}"))return;
var path=location.pathname,head=d.head.innerHTML,body=d.body.innerHTML,watch;
function stop(){watch.disconnect();removeEventListener("pointerdown",stop,true);removeEventListener("keydown",stop,true)}
function check(){
if(location.pathname!==path)return stop();
if(d.documentElement.id!=="__next_error__"&&!d.querySelector("[${PAGE_ERROR_ATTRIBUTE}]"))return;
stop();
d.documentElement.removeAttribute("id");
d.head.innerHTML=head;d.body.innerHTML=body;
var form=d.querySelector("#calculator form,form");
if(form){var note=d.createElement("p");note.className="small";note.setAttribute("role","status");note.textContent="Part of this page didn’t load. Reload it to use the calculator.";form.before(note)}
}
watch=new MutationObserver(check);
watch.observe(d,{childList:true,subtree:true,attributes:true,attributeFilter:["id"]});
addEventListener("pointerdown",stop,true);addEventListener("keydown",stop,true);
})()`;
