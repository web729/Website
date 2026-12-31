const links=[...document.querySelectorAll('.dock a[href^="#"]')];const sections=links.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){links.forEach(link=>link.classList.toggle('active',link.getAttribute('href')==='#'+entry.target.id));}})},{rootMargin:'-35% 0px -55% 0px'});sections.forEach(section=>observer.observe(section));}document.querySelectorAll('a[href^="#"]').forEach(link=>link.addEventListener('click',event=>{const target=document.querySelector(link.getAttribute('href'));if(target){event.preventDefault();target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}}));

// Scroll reveals, gentle hero cursor glow, and restrained project-card tilt.
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealTargets=document.querySelectorAll('.section-heading,.about-layout,.interest-strip,.timeline-item,.projects-heading,.project-card,.skills-list,.contact-content');
revealTargets.forEach((el,index)=>{el.classList.add('reveal');el.style.transitionDelay=(index%4)*75+'ms';});
if(!reduceMotion&&'IntersectionObserver'in window){
 const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');revealObserver.unobserve(entry.target);}}),{threshold:.12});
 revealTargets.forEach(el=>revealObserver.observe(el));
}else{revealTargets.forEach(el=>el.classList.add('is-visible'));}
const hero=document.querySelector('.hero');
if(hero&&window.matchMedia('(hover:hover) and (pointer:fine)').matches&&!reduceMotion){
 hero.addEventListener('pointermove',event=>{const rect=hero.getBoundingClientRect();hero.style.setProperty('--pointer-x',(event.clientX-rect.left)+'px');hero.style.setProperty('--pointer-y',(event.clientY-rect.top)+'px');hero.classList.add('pointer-active');});
 hero.addEventListener('pointerleave',()=>hero.classList.remove('pointer-active'));
}
if(!reduceMotion&&window.matchMedia('(hover:hover) and (pointer:fine)').matches){
 document.querySelectorAll('.project-card').forEach(card=>{
  card.addEventListener('pointermove',event=>{const r=card.getBoundingClientRect();const x=(event.clientX-r.left)/r.width-.5;const y=(event.clientY-r.top)/r.height-.5;card.style.transform='perspective(900px) rotateX('+(-y*3)+'deg) rotateY('+(x*3)+'deg) translateY(-3px)';});
  card.addEventListener('pointerleave',()=>{card.style.transform='';});
 });
}