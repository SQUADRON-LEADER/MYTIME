import React, { useEffect, useRef, useState } from 'react';
import './SnootLanding.css';
import './SnootResponsiveFix.css';

const recipes = [
  { name: 'Beef Feast', color: 'tomato', face: 'yolk', price: 2.1, ingredients: 'Beef · carrot · peas · brown rice', stamp: 'BIG BEEF ENERGY' },
  { name: 'Cluck Club', color: 'yolk', face: 'tomato', price: 1.9, ingredients: 'Chicken · sweet potato · spinach', stamp: 'THE GOOD CLUCK' },
  { name: 'Salmon Swim', color: 'tongue', face: 'cobalt', price: 2.4, ingredients: 'Salmon · potato · green beans', stamp: 'FISH WITH BENEFITS' },
  { name: 'Turkey Trot', color: 'lilac', face: 'tongue', price: 2.0, ingredients: 'Turkey · pumpkin · lentils', stamp: 'GOBBLE YOUR HEART' },
];

function Eyes({ className = '' }) {
  const left = useRef(null);
  const right = useRef(null);
  useEffect(() => {
    const move = (event) => {
      [left.current, right.current].forEach((eye) => {
        if (!eye) return;
        const rect = eye.parentElement.getBoundingClientRect();
        const dx = event.clientX - (rect.left + rect.width / 2);
        const dy = event.clientY - (rect.top + rect.height / 2);
        const angle = Math.atan2(dy, dx);
        const distance = Math.min(7, Math.hypot(dx, dy) / 30);
        eye.style.transform = `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance}px)`;
      });
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);
  return <span className={`snoot-eyes ${className}`} aria-hidden="true"><i><b ref={left} /></i><i><b ref={right} /></i></span>;
}

function Wordmark({ className = '' }) {
  return <span className={`snoot-wordmark ${className}`} aria-label="Snoot"><span>SN</span><Eyes /><span>T</span></span>;
}

function Face({ mood = 'happy', className = '' }) {
  const pupils = useRef([]);
  useEffect(() => {
    const move = (event) => pupils.current.forEach((pupil) => {
      if (!pupil) return;
      const rect = pupil.parentElement.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      const distance = Math.hypot(dx, dy) || 1;
      const travel = Math.min(12, distance / 18);
      pupil.style.transform = `translate(${dx / distance * travel}px, ${dy / distance * travel}px)`;
    });
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);
  return <svg className={`snoot-face ${className}`} viewBox="0 0 400 330" aria-hidden="true">
    {mood === 'curious' && <><path d="M73 40h74M253 32h74" stroke="currentColor" strokeWidth="15" strokeLinecap="round" /></>}
    <g className="face-eye"><circle cx="128" cy="105" r="68" /><circle className="eye-white" cx="128" cy="105" r="53" /><g ref={(node) => { pupils.current[0] = node; }} className="face-pupil"><circle className="eye-pupil" cx="140" cy="99" r="31" /><circle className="eye-glint" cx="151" cy="88" r="9" /></g></g>
    <g className="face-eye"><circle cx="272" cy="105" r="68" /><circle className="eye-white" cx="272" cy="105" r="53" /><g ref={(node) => { pupils.current[1] = node; }} className="face-pupil"><circle className="eye-pupil" cx="284" cy="99" r="31" /><circle className="eye-glint" cx="295" cy="88" r="9" /></g></g>
    <ellipse cx="200" cy="230" rx="115" ry="77" className="muzzle" />
    <path d="M200 225c-25 0-48-18-48-35 0-12 15-17 48-17s48 5 48 17c0 17-23 35-48 35Z" className="nose" />
    <path d={mood === 'wow' ? 'M183 263c0-20 34-20 34 0s-34 25-34 0Z' : 'M160 253c10 31 30 31 40 0 10 31 30 31 40 0'} className="mouth" />
    {mood !== 'wow' && <path d="M200 224v28" className="mouth" />}
    {mood === 'happy' && <path d="M186 263h28v28c0 14-28 14-28 0z" className="tongue" />}
  </svg>;
}

function Bowl({ className = '' }) {
  const bits = [[115,135,'#FF4B1F'],[164,115,'#3BB273'],[205,143,'#FFD23F'],[139,178,'#3BB273'],[183,187,'#FF4B1F'],[225,172,'#3BB273'],[100,188,'#FFD23F'],[158,218,'#FF4B1F'],[214,112,'#FF4B1F'],[132,100,'#FFD23F'],[235,218,'#FFD23F'],[112,222,'#3BB273']];
  return <svg className={`snoot-bowl ${className}`} viewBox="0 0 340 340" aria-hidden="true"><circle cx="180" cy="185" r="151" fill="var(--ink)"/><circle cx="170" cy="170" r="150" fill="var(--paper)" stroke="var(--ink)" strokeWidth="8"/><circle cx="170" cy="170" r="106" fill="#8A4A2E" stroke="var(--ink)" strokeWidth="6"/>{bits.map(([x,y,color],i)=><ellipse key={i} cx={x} cy={y} rx="12" ry="9" fill={color} stroke="var(--ink)" strokeWidth="3" transform={`rotate(${i*19} ${x} ${y})`}/>)}<path d="M78 102a110 110 0 0 1 44-38" fill="none" stroke="white" strokeWidth="10" strokeLinecap="round"/></svg>;
}

function Pack({ recipe = recipes[0], className = '' }) {
  return <div className={`food-pack pack-${recipe.color} ${className}`}><div className="pack-seal"/><Wordmark className="pack-mark"/><div className="pack-title">{recipe.name}</div><div className="pack-footer">GENTLY COOKED<br/>500G · 2 WEEKS</div><div className={`pack-badge badge-${recipe.face}`}><Face/></div><span className="pack-stamp">{recipe.stamp}</span></div>;
}

function Button({ children, onClick, variant = 'ink', className = '' }) {
  return <button className={`snoot-button button-${variant} ${className}`} onClick={onClick}>{children}<span aria-hidden="true">↗</span></button>;
}

const faqs = [
  ['Is fresh food really better than kibble?', 'Fresh food keeps its smell, texture and moisture. Dogs eat with their nose first, so it simply gets eaten — and you see what goes in.'],
  ['How do you work out portions?', 'From weight, age, breed and activity. Our vet-written formula gives your dog the right amount, and you can adjust it any time.'],
  ['How does delivery work?', 'Frozen packs arrive in a recyclable cool box every two weeks. Keep them in the freezer and thaw tomorrow’s dinner overnight.'],
  ['Can I pause or cancel?', 'Any time. Skip a box, swap a recipe or pause in two taps. No calls, no guilt trip.'],
  ['What if my dog doesn’t like it?', 'Tell us within 30 days and we’ll swap the recipe or refund the box.'],
];

export default function SnootLanding() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [flipped, setFlipped] = useState(null);
  const [review, setReview] = useState(0);
  const [faqOpen, setFaqOpen] = useState(0);
  const [dog, setDog] = useState('Biscuit');
  const [size, setSize] = useState(1);
  const [selected, setSelected] = useState(['beef', 'chicken']);
  const [mood, setMood] = useState('happy');
  const [count, setCount] = useState(0);
  const [phoneTilt, setPhoneTilt] = useState({ x: 0, y: 0 });
  const railRef = useRef(null);
  const drag = useRef(null);
  const suppressRecipeClick = useRef(false);
  const sizes = [{ label: 'S', name: 'Small', weight: 'under 10kg', price: 1.3, color: 'yolk' }, { label: 'M', name: 'Medium', weight: '10–25kg', price: 1.9, color: 'tongue' }, { label: 'L', name: 'Large', weight: '25–45kg', price: 2.6, color: 'lilac' }, { label: 'XL', name: 'XL', weight: '45kg+', price: 3.4, color: 'tomato' }];
  const dailyPrice = (sizes[size].price + selected.length * .1 + (selected.includes('salmon') ? .3 : 0)).toFixed(2);
  const reviews = [
    ['“Zoomies at the door every second Tuesday.”', 'Maya & Pretzel', 'Corgi, 4', 'yolk'],
    ['“The bowl is spotless before I put my shoes away.”', 'Tom & Biscuit', 'Terrier mix, 7', 'lilac'],
    ['“Picky eater? Not anymore. She sits by the fridge.”', 'Ana & Noodle', 'Lab, 3', 'tomato'],
    ['“Portions are spot on. Vet is happy, dog is happier.”', 'Sam & Olive', 'Beagle, 9', 'cobalt'],
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 470);
    window.addEventListener('scroll', onScroll, { passive: true });
    const sections = document.querySelectorAll('.snoot-reveal');
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); } }), { threshold: .12 });
    sections.forEach((section) => observer.observe(section));
    const nose = document.querySelector('.nose-panel');
    let counter;
    const counterObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !counter) {
        const start = performance.now();
        const tick = (now) => { const p = Math.min(1, (now - start) / 1800); setCount(Math.round(300 * (1 - (1 - p) ** 3))); if (p < 1) counter = requestAnimationFrame(tick); };
        counter = requestAnimationFrame(tick);
        counterObserver.disconnect();
      }
    }, { threshold: .3 });
    if (nose) counterObserver.observe(nose);
    return () => { window.removeEventListener('scroll', onScroll); observer.disconnect(); counterObserver.disconnect(); cancelAnimationFrame(counter); };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event) => { if (event.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [menuOpen]);

  const go = (id) => { setMenuOpen(false); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); };
  const toggleRecipe = (id) => setSelected((current) => current.includes(id) ? current.length > 1 ? current.filter((item) => item !== id) : current : [...current, id].slice(-2));
  const dragStart = (event) => { drag.current = { x: event.clientX, left: railRef.current.scrollLeft, moved: false }; railRef.current.setPointerCapture(event.pointerId); };
  const dragMove = (event) => { if (drag.current) { const distance = event.clientX - drag.current.x; if (Math.abs(distance) > 6) drag.current.moved = true; railRef.current.scrollLeft = drag.current.left - distance; } };
  const dragEnd = () => { if (drag.current) suppressRecipeClick.current = drag.current.moved; drag.current = null; };
  const tiltPhone = (event) => { const rect = event.currentTarget.getBoundingClientRect(); setPhoneTilt({ x: ((event.clientY - rect.top) / rect.height - .5) * -12, y: ((event.clientX - rect.left) / rect.width - .5) * 18 }); };

  return <div className="snoot-site" id="top">
    <header className="snoot-nav">
      <a className="nav-brand" href="#top" aria-label="Snoot home"><span className="brand-symbol"><Eyes/></span><Wordmark/></a>
      <nav className="nav-links" aria-label="Main navigation">{[['how','How it works'],['recipes','Recipes'],['nose','Our nose'],['reviews','Reviews']].map(([id,label])=><button key={id} onClick={()=>go(id)}>{label}</button>)}</nav>
      <Button variant="yolk" className="nav-cta" onClick={()=>go('quiz')}>Build my plan</Button>
      <button className={`nav-menu-trigger ${scrolled?'is-visible':''}`} onClick={()=>setMenuOpen(true)} aria-label="Open menu"><span/>MENU</button>
    </header>

    <div className={`menu-sheet ${menuOpen?'is-open':''}`} aria-hidden={!menuOpen}>
      <button className="menu-close" onClick={()=>setMenuOpen(false)}>Close <span>×</span></button>
      <div className="menu-face"><Face mood="wow"/></div>
      <nav>{[['how','How it works'],['recipes','Recipes'],['nose','The nose'],['reviews','Reviews'],['quiz','Build my plan']].map(([id,label],i)=><button key={id} style={{'--i':i}} onClick={()=>go(id)}>{label}<span>↗</span></button>)}</nav>
      <p>FRESH FOOD FOR GOOD NOSES.</p>
    </div>

    <main>
      <section className="hero-panel snoot-reveal">
        <div className="hero-ticker"><span>FIRST BOX 50% OFF</span><b>✳</b><span>FRESH, NEVER KIBBLE</span><b>✳</b><span>VET-WRITTEN RECIPES</span><b>✳</b><span>FREE DELIVERY</span><b>✳</b><span>PAUSE ANY TIME</span></div>
        <div className="hero-main">
          <div className="hero-copy"><span className="eyebrow">A BETTER KIND OF DINNER CLUB</span><h1>FRESH FOOD<br/>FOR GOOD <span>NOSES.</span></h1><p>Real ingredients, gently cooked and portioned for the one who waits by the bowl.</p><div className="hero-actions"><Button variant="ink" onClick={()=>go('quiz')}>Build my plan</Button><Button variant="outline" onClick={()=>go('recipes')}>Meet the menu</Button></div><div className="hero-proof"><span className="proof-dots">● ● ● ● ●</span><span>4.9/5 from very good eaters</span></div></div>
          <div className="hero-art"><div className="hero-sunburst">NOSE<br/>FIRST!</div><div className="hero-pack-wrap"><Pack/></div><div className="hero-bowl-wrap"><Bowl/></div><span className="hero-scribble">actually<br/>looks like food</span><span className="hero-tape">GOOD DOG FOOD</span></div>
        </div>
        <div className="hero-bottomline"><span>SMALL BATCHES · BIG TAIL WAGS</span><span>MADE FOR THE MESSY, THE PICKY & THE VERY GOOD</span><span>SCROLL TO SNIFF ↓</span></div>
      </section>

      <section className="blockticker" aria-label="Fresh food. Good noses. Happy dogs."><div className="blockticker-track">{['SNIFF IT','FRESH','GET SNOOT','NEVER KIBBLE','GOOD NOSE','CLEAN BOWLS'].concat(['SNIFF IT','FRESH','GET SNOOT','NEVER KIBBLE','GOOD NOSE','CLEAN BOWLS']).map((item,i)=><span key={i} className={`ticker-tile tile-${i%4}`}>{item}{i%2===0&&<Eyes/>}</span>)}</div></section>

      <section className="how-section section-wrap" id="how"><div className="section-heading snoot-reveal"><div><span className="eyebrow">THREE STEPS, ONE CLEAN BOWL</span><h2>GOOD FOOD.<br/><span>NO BIG FUSS.</span></h2></div><p>Less label-reading. More bowl-licking. Dinner gets a whole lot easier from here.</p></div><div className="steps-grid">
        <article className="step-card step-yellow snoot-reveal"><span className="step-number">01 / THE INTRO</span><Face mood="curious" className="step-face"/><h3>Tell us about<br/>your good dog.</h3><p>Name, size, age, zoomies. Two minutes, no forms that feel like forms.</p><span className="step-doodle">HI, BESTIE</span></article>
        <article className="step-card step-pink snoot-reveal"><span className="step-number">02 / THE COOK</span><div className="step-bowl"><Bowl/></div><h3>We cook.<br/>They sniff.</h3><p>Real meat and veg, gently cooked in small batches and portioned to the gram.</p><span className="step-doodle">MMM, YES</span></article>
        <article className="step-card step-lilac snoot-reveal"><span className="step-number">03 / THE BOX</span><div className="delivery-box"><div className="box-flap"/><Wordmark/><span>OPEN NOSE FIRST</span></div><h3>Dinner lands.<br/>Paws up.</h3><p>Frozen packs every two weeks. Skip, swap or pause from your phone.</p><span className="step-doodle">ON ITS WAY</span></article>
      </div></section>

      <section className="recipes-section" id="recipes"><div className="section-wrap"><div className="section-heading snoot-reveal"><div><span className="eyebrow">PICK A FAVOURITE. OR FOUR.</span><h2>FOUR BOWLS,<br/><span>ZERO BEIGE.</span></h2></div><p>Gently cooked in small batches. Real meat, real veg, nothing your dog can’t pronounce.</p></div></div><div className="recipe-rail" ref={railRef} onPointerDown={dragStart} onPointerMove={dragMove} onPointerUp={dragEnd} onPointerCancel={dragEnd}>
        {recipes.map((recipe,i)=><button key={recipe.name} className={`recipe-card recipe-${recipe.color} ${flipped===i?'is-flipped':''}`} onClick={()=>{if(suppressRecipeClick.current){suppressRecipeClick.current=false;return;}setFlipped(flipped===i?null:i)}} aria-label={`${recipe.name}, flip for ingredients`}><span className="recipe-inner"><span className="recipe-front"><Pack recipe={recipe}/><span className="recipe-card-meta"><b>{recipe.name}</b><small>FROM £{recipe.price.toFixed(2)} / DAY</small></span><span className="flip-hint">FLIP TO SNIFF ↻</span></span><span className="recipe-back"><span className="eyebrow">WHAT’S INSIDE</span><strong>{recipe.ingredients.split(' · ').join('\n')}</strong><span>VET-WRITTEN · GENTLY COOKED · 0 FILLERS</span><Face mood="happy"/></span></span></button>)}
      </div><div className="rail-caption section-wrap"><span>DRAG TO MEET THE MENU</span><Button variant="ink" onClick={()=>go('quiz')}>Pick two for my plan</Button></div></section>

      <section className="nose-panel section-wrap" id="nose"><div className="nose-copy snoot-reveal"><span className="eyebrow">THE NOSE KNOWS</span><div className="nose-count">{count}<span>M</span></div><h2>THAT’S HOW MANY SCENT RECEPTORS A DOG HAS.</h2><p>Yours has about six million. So we cook for the nose first: real meat, proper smell, no kibble dust.</p></div><div className="nose-art" onPointerEnter={()=>setMood('wow')} onPointerLeave={()=>setMood('happy')}><div className="scent-lines"><i/><i/><i/></div><Face mood={mood}/><span className="nose-hover-label">HOVER FOR A WOW</span></div><span className="nose-side-note">SNIFFING SINCE ALWAYS / FRESH SINCE NOW</span></section>

      <section className="reviews-section section-wrap" id="reviews"><div className="review-copy snoot-reveal"><span className="eyebrow">THE VERY GOOD WORD</span><h2>4.9 FROM<br/><span>12,000 DOGS.</span></h2><p>Owners write the words. Dogs leave the bowls clean.</p><Button variant="ink" onClick={()=>setReview((review+1)%reviews.length)}>Next review</Button></div><div className="review-stack">{reviews.map(([quote,who,dogName,color],i)=>{const index=(review+i)%reviews.length;const item=reviews[index];return <article key={index} className={`review-card review-${item[3]} ${i===0?'review-top':''}`} style={{'--depth':i,'--tilt':`${[4,-3,2,-5][index]}deg`}}><span className="review-stars">★★★★★</span><p>{item[0]}</p><div className="review-author"><span className="review-avatar"><Face mood={index===0?'wow':'happy'}/></span><span><b>{item[1]}</b><small>{item[2]}</small></span></div></article>})}</div></section>

      <section className="quiz-section section-wrap" id="quiz"><div className="quiz-form snoot-reveal"><span className="eyebrow">YOUR TWO-MINUTE SNIFF TEST</span><h2>HOW BIG IS<br/><span>{dog||'YOUR DOG'}?</span></h2><label className="dog-name-label">WHAT DO THEY ANSWER TO?<input value={dog} maxLength="14" onChange={(event)=>setDog(event.target.value)}/></label><div className="size-picker" aria-label="Choose dog size">{sizes.map((item,i)=><button key={item.label} className={`size-option size-${item.color} ${size===i?'is-selected':''}`} onClick={()=>{setSize(i);setMood('curious')}}><b>{item.label}</b><span>{item.name}</span><small>{item.weight}</small></button>)}</div><p className="eyebrow recipe-pick-label">PICK TWO RECIPES</p><div className="quiz-recipes">{recipes.map((recipe)=><button key={recipe.name} className={selected.includes(recipe.name.split(' ')[0].toLowerCase())?'is-selected':''} onPointerEnter={()=>setMood('curious')} onClick={()=>toggleRecipe(recipe.name.split(' ')[0].toLowerCase())}>{recipe.name.replace(' ',' ')}</button>)}</div></div><aside className="plan-card"><div className="plan-face"><Face mood={mood}/></div><span className="eyebrow">{dog||'YOUR DOG'}’S VERY GOOD PLAN</span><div className="plan-price">£{dailyPrice}<small>/ day</small></div><ul>{selected.map((id)=>{const recipe=recipes.find((item)=>item.name.split(' ')[0].toLowerCase()===id);return <li key={id}>{recipe?.name}<span>{sizes[size].name} portion</span></li>})}</ul><p>Billed every two weeks · free delivery · pause any time</p><Button variant="yolk" onClick={()=>window.location.href='/auth'}>Start {dog||'my'}’s plan</Button><span className="discount-badge">50%<small>OFF BOX 1</small></span></aside></section>

      <section className="app-section section-wrap"><div className="app-copy snoot-reveal"><span className="eyebrow">GOOD FOOD, GOOD TO GO</span><h2>DINNER,<br/><span>HANDLED.</span></h2><p>Portions, deliveries and a bowl streak in one place. Skip, swap or pause in two taps.</p><div className="app-actions"><Button variant="ink" onClick={()=>go('quiz')}>Build a plan</Button><a href="#faq">How it works <span>↗</span></a></div></div><div className="app-stage" onPointerMove={tiltPhone} onPointerLeave={()=>setPhoneTilt({x:0,y:0})}><div className="app-phone" style={{transform:`rotateX(${phoneTilt.x}deg) rotateY(${phoneTilt.y}deg)`}}><div className="phone-screen"><div className="phone-notch"/><div className="phone-top"><Wordmark/><span>•••</span></div><span className="eyebrow">DINNER IN</span><strong>2H 14M</strong><Bowl/><div className="bowl-streak"><span>BOWL STREAK</span><b>12 DAYS ✳</b></div><button>MARK AS EATEN</button></div></div><div className="app-chip chip-one"><span>✦</span> Dinner in 10 min!</div><div className="app-chip chip-two">BOX LANDS TUESDAY · 6–9 PM</div><div className="app-chip chip-three">12-DAY BOWL STREAK</div></div></section>

      <section className="faq-section section-wrap" id="faq"><div className="faq-heading snoot-reveal"><span className="eyebrow">NO QUESTION TOO NOSEY</span><h2>QUESTIONS,<br/><span>SNIFFED OUT.</span></h2></div><div className="faq-list">{faqs.map(([question,answer],i)=><article className={`faq-item ${faqOpen===i?'is-open':''}`} key={question}><button onClick={()=>setFaqOpen(faqOpen===i?-1:i)} aria-expanded={faqOpen===i}><span>{question}</span><i>{faqOpen===i?'−':'+'}</i></button><div className="faq-answer"><p>{answer}</p></div></article>)}</div></section>
    </main>

    <footer className="snoot-footer section-wrap"><div className="footer-main"><div className="footer-brand"><Wordmark/><p>Fresh food for good noses.</p><a className="footer-email" href="mailto:woof@snoot.example">woof@snoot.example</a><div className="footer-social"><a href="#recipes">Recipes</a><a href="#how">Our story</a><a href="#faq">Help</a></div></div><div className="footer-links"><div><b>THE GOOD STUFF</b><a href="#recipes">Recipes</a><a href="#quiz">Plans</a><a href="#app">The app</a></div><div><b>HERE TO HELP</b><a href="#faq">FAQ</a><a href="#faq">Delivery</a><a href="mailto:woof@snoot.example">Contact</a></div><div><b>THE SMALL PRINT</b><a href="#faq">Privacy</a><a href="#faq">Terms</a><button onClick={()=>go('top')}>Back to top ↑</button></div></div></div><div className="footer-ball-pit" aria-hidden="true">{Array.from({length:18},(_,i)=><i key={i} style={{'--ball-i':i,'--ball-color':['#FF4B1F','#2340E8','#FFFBF2','#FF8EC0','#B8A4FF','#1A1311'][i%6]}}/>)}</div><div className="footer-bottom"><span>© 2026 SNOOT FOODS LTD. · MADE FOR VERY GOOD DOGS</span><Wordmark/><span>FRESH FOOD FOR GOOD NOSES.</span></div></footer>
  </div>;
}