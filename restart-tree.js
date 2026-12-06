addEventListener('keydown',e=>{
 if(e.code!=='KeyG'||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target?.closest?.('input,textarea,[contenteditable=true]'))return;
 e.preventDefault();e.stopImmediatePropagation();
 const root=new URL('./index.html',import.meta.url);root.search='rev=release45';
 window.top.location.assign(root.href);
},true);
