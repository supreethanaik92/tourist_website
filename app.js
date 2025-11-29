// app.js — simple SPA router + sample data and DOM rendering
const sample = {
  posts: [
    {
      id: 'p1', title: 'Seaside Strolls & Buntings', author: 'Anu', date:'2025-10-02',
      image:'https://www.karnataka.com/wp-content/uploads/2011/12/surathkal-beach.jpg', tags:['beaches','food'], category:'Beaches',
      excerpt:'A breezy walk along the beach at sunset...', content: 'Full article content: enjoy the seafood stalls, historic lighthouse, and must-try GSB cuisine. Tips: carry water.'
    },
    {
      id: 'p2', title: 'Hidden Cafes of Kudla', author: 'Ravi', date:'2025-09-12',
      image:'https://hellomangaluru.online/media/2020/12/CamScanner-12-10-2020-13.43.06_7.jpg', tags:['food','local'], category:'Food',
      excerpt:'A guide to the cosy cafes tucked behind alleys.', content: 'Explore local filter coffee, snacks, and the best sunset views.'
    },
    {
      id: 'p3', title: 'Temple Trails & Heritage', author: 'Meera', date:'2025-08-20',
      image:' https://karnatakatourism.org/wp-content/uploads/2020/05/Famous-temples-in-managalore-THumb.jpg', tags:['culture','heritage'], category:'Culture',
      excerpt:'Historic temples, architecture and festivals explained.', content: 'Details on dress code, timings, and respectful practices.'
    }
  ],
  destinations: [
    { id:'d1', title:'Kudla Beach', image:'https://www.karnataka.com/wp-content/uploads/2011/12/ullal-beach-mangalore.jpg', summary:'A long promenade, sunset spots and seafood stalls.',
      content:'Kudla Beach is central to city life. Best time: evenings. Local tip: try the fish fry at the north pier.','tips':['Go at sunset','Carry sunscreen'], related:['p1']},
    { id:'d2', title:'Old Port Quarter', image:'  https://s7ap1.scene7.com/is/image/incredibleindia/2-old-mangalore-port-mangalore-karnataka-attr-hero?qlt=82&ts=1726722144982', summary:'Fishermen, markets & heritage warehouses.', content:'A lively market area with spices and sea salt.', tips:['Bargain gently'], related:['p1','p3']}
  ],
  guides: [
    { id:'g1', name:'Suresh', photo:' https://t3.ftcdn.net/jpg/08/92/51/30/360_F_892513093_KakDiIB40nl0Cwq3bpvrF2p7dEz7XhLB.jpg', bio:'Local guide with 10 years experience; specialises in heritage walks.', expertise:'Heritage, Food, Walking tours', reviews:[{name:'Anu',text:'Excellent!'}, {name:'Ravi', text:'Very informative.'}], posts:['p3'] },
    { id:'g2', name:'Latha', photo:' https://media.istockphoto.com/id/1431112826/photo/travel-education-and-a-teacher-with-students-on-school-field-trip-on-urban-tour-woman-city.jpg?s=612x612&w=0&k=20&c=-E9h2V4m1OclhdO7RAQMeZ2iq9x4dY7GVB3PJvnD7ao=', bio:'Food lover and cultural storyteller.', expertise:'Food, Culture', reviews:[], posts:['p2'] }
  ],
   
};

// === simple router based on location.hash ===
const routes = {
  '/': renderHome,
  '/blog': renderBlog,
  '/post': renderPost,
  '/destinations': renderDestinations,
  '/destination': renderDestinationDetail,
  '/guides': renderGuides,
  '/guide': renderGuideDetail,
  '/about': renderAbout,
  '/contact': renderContact,
  
};

const app = document.getElementById('app');
const templates = {};
document.querySelectorAll('template').forEach(t => templates[t.id] = t.content);

// init
window.addEventListener('hashchange', handleRoute);
document.addEventListener('DOMContentLoaded', () => {
  handleRoute();
  attachHeader();
  renderFeaturedAndRecent();
  document.getElementById('hamburger').addEventListener('click', ()=> {
    document.querySelector('.nav').classList.toggle('open')
  })
});

function parseRoute() {
  const hash = location.hash.slice(1) || '/';
  const [path, id] = hash.split('/').filter(Boolean);
  if(!path) return { route:'/', params:{}};
  // match known patterns
  if(path === 'post') return { route:'/post', params:{id: id} };
  if(path === 'destination') return { route:'/destination', params:{id: id} };
  if(path === 'guide') return { route:'/guide', params:{id: id} };
  return { route:'/' + path, params:{}};
}

function handleRoute(){
  const r = parseRoute();
  const fn = routes[r.route] || renderNotFound;
  fn(r.params);
}

/* ------------ Renderers ------------- */

function clear() { app.innerHTML = '' }

function renderHome() {
  clear();
  const node = document.importNode(templates['home-template'], true);
  app.appendChild(node);
  // populate featured and recent are handled globally via function
  renderFeaturedAndRecent();
}

function renderFeaturedAndRecent(){
  const featured = document.getElementById('featured-list');
  if(!featured) return;
  featured.innerHTML = '';
  sample.posts.slice(0,3).forEach(p => {
    const card = domCard(p);
    featured.appendChild(card);
  });
  // recent list
  const recent = document.getElementById('recent-list');
  recent.innerHTML = '';
  sample.posts.forEach(p => {
    const c = domCard(p, true);
    recent.appendChild(c);
  });
  // categories
  const categories = [...new Set(sample.posts.map(p => p.category))];
  const cats = document.getElementById('categories-list');
  cats.innerHTML = '';
  categories.forEach(c => {
    const li = document.createElement('li');
    li.textContent = c;
    cats.appendChild(li);
  });
}

function renderBlog(){
  clear();
  const node = document.importNode(templates['blog-template'], true);
  app.appendChild(node);
  const list = document.getElementById('blog-list');
  const catSelect = document.getElementById('category-filter');
  const search = document.getElementById('blog-search');

  const categories = ['','All', ...new Set(sample.posts.map(p=>p.category))];
  categories.forEach(c => {
    const opt = document.createElement('option'); opt.value = c==='All'?'':c; opt.textContent = c; catSelect.appendChild(opt);
  });

  function refresh(){
    const q = search.value.trim().toLowerCase();
    const cat = catSelect.value;
    list.innerHTML = '';
    sample.posts.filter(p => {
      return (!cat || p.category === cat) && (!q || (p.title+p.excerpt+p.tags.join(' ')).toLowerCase().includes(q));
    }).forEach(p => list.appendChild(domCard(p)));
  }
  search.addEventListener('input', refresh);
  catSelect.addEventListener('change', refresh);
  refresh();
}

function renderPost({id}){
  const post = sample.posts.find(p=>p.id===id);
  if(!post) return renderNotFound();
  clear();
  const node = document.importNode(templates['post-template'], true);
  app.appendChild(node);
  document.getElementById('post-title').textContent = post.title;
  document.getElementById('post-author').textContent = post.author;
  document.getElementById('post-date').textContent = post.date;
  document.getElementById('post-image').src = post.image;
  document.getElementById('post-content').textContent = post.content;
  document.getElementById('post-author-bio').textContent = 'Local contributor and traveller.';
  const tagsWrap = document.getElementById('post-tags');
  post.tags.forEach(t => {
    const b = document.createElement('button'); b.className='chip'; b.textContent = t; tagsWrap.appendChild(b);
  });

  // comments
  const commentsList = document.getElementById('comments-list');
  function renderComments(){
    commentsList.innerHTML = '';
    const arr = sample.comments[post.id] || [];
    arr.forEach(c => {
      const el = document.createElement('div'); el.className='comment';
      el.innerHTML = `<strong>${c.name}</strong> <small style="color:var(--muted)">• ${c.date}</small><div>${c.text}</div>`;
      commentsList.appendChild(el);
    });
  }
  renderComments();
  document.getElementById('comment-form').addEventListener('submit', e=>{
    e.preventDefault();
    const name = document.getElementById('comment-name').value.trim();
    const text = document.getElementById('comment-text').value.trim();
    if(!name||!text) return;
    sample.comments[post.id] = sample.comments[post.id]||[];
    sample.comments[post.id].push({name, text, date: new Date().toISOString().slice(0,10)});
    renderComments();
    e.target.reset();
  });
}

function renderDestinations(){
  clear();
  const node = document.importNode(templates['destinations-template'], true);
  app.appendChild(node);
  const wrap = document.getElementById('dest-list');
  sample.destinations.forEach(d => {
    const card = document.createElement('div'); card.className='card';
    card.innerHTML = `<img src="${d.image}" alt="${d.title}"><h4>${d.title}</h4><p>${d.summary}</p><a href="#/destination/${d.id}" class="btn-outline">View</a>`;
    wrap.appendChild(card);
  });
}

function renderDestinationDetail({id}){
  const d = sample.destinations.find(x=>x.id===id);
  if(!d) return renderNotFound();
  clear();
  const node = document.importNode(templates['destination-detail-template'], true);
  app.appendChild(node);
  document.getElementById('dest-title').textContent = d.title;
  document.getElementById('dest-image').src = d.image;
  document.getElementById('dest-content').textContent = d.content;
  const tips = document.getElementById('dest-tips');
  d.tips.forEach(t => tips.appendChild(Object.assign(document.createElement('li'),{textContent:t})));
  const related = document.getElementById('dest-related');
  d.related.forEach(pid => {
    const p = sample.posts.find(x=>x.id===pid);
    if(p){ const el = document.createElement('div'); el.className='card'; el.innerHTML=`<h4>${p.title}</h4><p>${p.excerpt}</p><a href="#/post/${p.id}" class="btn">Read</a>`; related.appendChild(el) }
  });
}

function renderGuides(){
  clear();
  const node = document.importNode(templates['guides-template'], true);
  app.appendChild(node);
  const wrap = document.getElementById('guide-list');
  sample.guides.forEach(g => {
    const card = document.createElement('div'); card.className='card';
    card.innerHTML = `<img src="${g.photo}" alt="${g.name}"><h4>${g.name}</h4><p>${g.bio}</p><a href="#/guide/${g.id}" class="btn-outline">View Profile</a>`;
    wrap.appendChild(card);
  });
}

function renderGuideDetail({id}){
  const g = sample.guides.find(x=>x.id===id);
  if(!g) return renderNotFound();
  clear();
  const node = document.importNode(templates['guide-detail-template'], true);
  app.appendChild(node);
  document.getElementById('guide-photo').src = g.photo;
  document.getElementById('guide-name').textContent = g.name;
  document.getElementById('guide-bio').textContent = g.bio;
  document.getElementById('guide-expertise').textContent = g.expertise;
  document.getElementById('guide-contact').href = `mailto:guide-${g.id}@example.com`;
  const rev = document.getElementById('guide-reviews');
  g.reviews.forEach(r => {
    const d = document.createElement('div'); d.className='comment';
    d.innerHTML = `<strong>${r.name}</strong><div>${r.text}</div>`; rev.appendChild(d);
  });
  const postsWrap = document.getElementById('guide-posts');
  g.posts.forEach(pid => {
    const p = sample.posts.find(x=>x.id===pid);
    if(p){ const el = document.createElement('div'); el.className='card'; el.innerHTML=`<h4>${p.title}</h4><a href="#/post/${p.id}" class="btn-outline">Read</a>`; postsWrap.appendChild(el) }
  });
}

function renderAbout(){
  clear();
  const node = document.importNode(templates['about-template'], true);
  app.appendChild(node);
}

function renderContact(){
  clear();
  const node = document.importNode(templates['contact-template'], true);
  app.appendChild(node);
  document.getElementById('contact-form').addEventListener('submit', e=> {
    e.preventDefault();
    alert('Thanks! This demo does not actually send messages.');
    e.target.reset();
  })
}

function renderDashboard(){
  clear();
  const node = document.importNode(templates['dashboard-template'], true);
  app.appendChild(node);
  document.getElementById('stat-users').textContent = sample.usersCount;
  document.getElementById('stat-posts').textContent = sample.posts.length;
  document.getElementById('stat-comments').textContent = Object.values(sample.comments).flat().length;
  const activity = document.getElementById('activity-list');
  sample.activity.forEach(a => { const d = document.createElement('div'); d.className='list-item'; d.textContent = a; activity.appendChild(d) });
}

function renderNotFound(){ clear(); app.innerHTML = '<section class="container"><h2>Not found</h2><p>The page you requested does not exist.</p></section>' }

 

function domCard(p, narrow=false){
  const el = document.createElement('div'); el.className='card';
  el.innerHTML = `<img src="${p.image}" alt="${p.title}"><h4>${p.title}</h4><p>${p.excerpt}</p><div class="meta">By ${p.author} • ${p.date}</div><div class="card-actions" style="margin-top:12px"><a href="#/post/${p.id}" class="btn">Read</a> <a href="#/destinations" class="btn-outline">Explore</a></div>`;
  return el;
}

 
