/* Add the WhatsApp number in international digits only, e.g. 2189XXXXXXXX. */
const SITAR_CONFIG = { whatsappNumber: '218926554916', whatsappHandle: '@sitar_ly' };
const brandIntro = document.querySelector('#brand-intro');
window.addEventListener('load', () => setTimeout(() => brandIntro?.classList.add('is-hidden'), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1050));
const header = document.querySelector('.site-header');
const menu = document.querySelector('.menu-toggle');
const links = document.querySelector('.nav-links');
menu.addEventListener('click', () => { const open = links.classList.toggle('open'); menu.setAttribute('aria-expanded', open); });
links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { links.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); }));
addEventListener('scroll', () => header.classList.toggle('scrolled', scrollY > 25), {passive:true});
document.querySelectorAll('.reveal').forEach(el => new IntersectionObserver(([entry], observer) => { if(entry.isIntersecting){ el.classList.add('visible'); observer.unobserve(el); } }, {threshold:.12}).observe(el));
document.querySelectorAll('.solution').forEach(button => button.addEventListener('click', () => { document.querySelector('.solution.active').classList.remove('active'); button.classList.add('active'); const image = document.querySelector('#solution-image'); image.style.opacity = 0; setTimeout(()=>{ image.src=button.dataset.image; image.alt=button.textContent.trim(); image.style.opacity=1; },160); }));
const modal = document.querySelector('#gallery'); let galleryTrigger;
document.querySelectorAll('.project').forEach(p => p.addEventListener('click', () => { galleryTrigger=p; modal.querySelector('img').src=p.dataset.full; modal.querySelector('img').alt=p.querySelector('img').alt; modal.showModal(); modal.querySelector('.close-modal').focus(); }));
modal.querySelector('.close-modal').addEventListener('click', ()=>modal.close()); modal.addEventListener('click', e=>{if(e.target===modal)modal.close()}); modal.addEventListener('close', ()=>galleryTrigger?.focus());
document.querySelector('#year').textContent = new Date().getFullYear();
document.querySelectorAll('img:not(.hero-image)').forEach(img => { img.loading = 'lazy'; img.decoding = 'async'; });
const productTypes = ['medical', 'zebra', 'roller', 'office', 'blackout', 'custom'];
document.querySelectorAll('.product-card .mini-link').forEach((link, index) => { link.href = `product.html?type=${productTypes[index]}`; });
const quoteParams = new URLSearchParams(location.search);
if (quoteParams.get('project')) document.querySelector('select[name="project"]').value = quoteParams.get('project');
if (quoteParams.get('curtain')) document.querySelector('select[name="curtain"]').value = quoteParams.get('curtain');
document.querySelectorAll('[data-offer]').forEach(link => link.addEventListener('click', () => {
  const project = document.querySelector('select[name="project"]');
  if (project) project.value = link.dataset.offer;
}));
document.querySelector('#quote-form').addEventListener('submit', e => {
  e.preventDefault();
  const form=e.currentTarget, error=form.querySelector('.form-error');
  if(!form.checkValidity()){ error.textContent='يرجى إدخال الاسم، رقم هاتف صالح، ونوع المشروع.'; form.reportValidity(); return; }
  if(!SITAR_CONFIG.whatsappNumber){ error.textContent=`سيُفعّل الإرسال عند إضافة رقم واتساب المرتبط بـ ${SITAR_CONFIG.whatsappHandle}.`; return; }
  const d=new FormData(form);
  const text=[
    'طلب عرض سعر جديد', `الاسم: ${d.get('name')}`, `الهاتف: ${d.get('phone')}`,
    `نوع المشروع: ${d.get('project')}`, `الستائر: ${d.get('curtain') || 'لم يحدد'}`,
    `الموقع: ${d.get('location') || 'لم يحدد'}`, `المقاسات: ${d.get('dimensions') || 'لم تحدد'}`,
    `التفاصيل: ${d.get('details') || 'لا توجد تفاصيل إضافية'}`
  ].join('\n');
  window.open(`https://wa.me/${SITAR_CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
});
