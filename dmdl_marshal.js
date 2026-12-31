(function(){
  function run(){
    var t=document.getElementById('commish_article');
    if(!t||t.getAttribute('data-dmdl-mw'))return;
    t.setAttribute('data-dmdl-mw','1');
    var cap=t.querySelector('caption span');
    if(cap)cap.textContent='Word from the Marshal';
    var au=t.querySelector('th.articleauthor');
    if(au){
      var m=au.textContent.match(/Commissioner on\s+\w{3}\s+(\w{3}\s+\d{1,2})\b.*?(\d{4})/);
      au.textContent='Posted by the Commish'+(m?' \u00b7 '+m[1]+', '+m[2]:'');
    }
    var canWrite=Array.prototype.some.call(document.querySelectorAll('a'),function(a){
      return /^Become (Owner|Commissioner)$/.test(a.textContent.trim());
    });
    Array.prototype.forEach.call(t.querySelectorAll('a'),function(a){
      var x=a.textContent.trim();
      if(x==='Reply To Article'){a.style.display='none';}
      else if(x==='Write New Article'){a.className+=' dm-mw-btn dm-mw-write';if(!canWrite)a.style.display='none';}
      else if(x==='View All Articles'){a.textContent='All write-ups';a.className+=' dm-mw-btn dm-mw-all';}
    });
    var d=t.querySelector('td>div');
    if(d)Array.prototype.forEach.call(d.childNodes,function(n){if(n.nodeType===3)n.nodeValue='';});
  }
  run();
  document.addEventListener('DOMContentLoaded',run);
  window.addEventListener('load',run);
  var n=0,iv=setInterval(function(){run();if(++n>20)clearInterval(iv);},500);
})();
