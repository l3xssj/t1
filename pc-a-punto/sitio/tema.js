(()=>{let t;try{t=localStorage.getItem('tema')}catch{}document.documentElement.dataset.tema=t==='claro'||t==='oscuro'?t:matchMedia('(prefers-color-scheme: dark)').matches?'oscuro':'claro'})();
