import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const app = initializeApp({
  apiKey: "AIzaSyB889rCeZlr7tq5XBnREEAkrl1ZnCFbrVc",
  authDomain: "quesadillas-cedy.firebaseapp.com",
  projectId: "quesadillas-cedy",
  storageBucket: "quesadillas-cedy.firebasestorage.app",
  messagingSenderId: "801285384466",
  appId: "1:801285384466:web:c5cf89b8036b12c253ebcb"
});
export const auth = getAuth(app);
export const db = getFirestore(app);
export const logout = () => signOut(auth).then(() => location.reload());

// Pantalla de acceso del personal: muestra #app solo con sesión iniciada
export function gate(subtitle, onUser) {
  const el = document.createElement("div");
  el.className = "login";
  el.innerHTML = `<div class="login-card"><img src="LOGO.png" alt="" /><h1>Quesadillas CEDY</h1>
    <p>${subtitle}. Inicia sesión para continuar.</p>
    <form><input type="email" required placeholder="Correo" autocomplete="username" />
    <input type="password" required placeholder="Contraseña" autocomplete="current-password" />
    <button class="btn btn-red btn-block">Entrar</button></form>
    <p class="err hidden">Correo o contraseña incorrectos.</p></div>`;
  document.body.append(el);
  const [mail, pass] = el.querySelectorAll("input"), err = el.querySelector(".err");
  el.querySelector("form").onsubmit = async (e) => {
    e.preventDefault();
    try { await signInWithEmailAndPassword(auth, mail.value.trim(), pass.value); }
    catch { err.classList.remove("hidden"); }
  };
  onAuthStateChanged(auth, (u) => {
    el.classList.toggle("hidden", !!u);
    document.getElementById("app").classList.toggle("hidden", !u);
    if (u) onUser(u);
  });
}

// Alarma (Web Audio). El navegador exige un toque en la página para permitir sonido.
let ac = null;
const unlock = () => {
  const A = window.AudioContext || window.webkitAudioContext;
  ac = ac || new A();
  if (ac.state === "suspended") ac.resume();
  return ac;
};
["click", "keydown", "touchstart"].forEach(ev => document.addEventListener(ev, unlock, { passive: true }));
export const soundReady = () => !!ac && ac.state === "running";
export function chime() {
  try {
    const c = unlock();
    [880, 1174.66, 880, 1174.66].forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + i * 0.16;
      o.type = "triangle";
      o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.5, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      o.connect(g); g.connect(c.destination);
      o.start(t); o.stop(t + 0.16);
    });
  } catch (e) { /* sin audio */ }
}

export const money = (n) => "$" + Number(n || 0).toLocaleString("es-MX");
export const isToday = (ts) => !ts || !ts.toDate || ts.toDate().toDateString() === new Date().toDateString();
export const minutesSince = (ts) => ts && ts.toDate ? Math.max(0, Math.floor((Date.now() - ts.toDate().getTime()) / 60000)) : 0;
export const hhmm = (ts) => ts && ts.toDate ? ts.toDate().toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" }) : "—";
export const orderTitle = (o) =>
  o.order_type === "mesa" ? `Mesa ${o.table}` :
  o.order_type === "llamada" ? `Llamada · ${o.customer_name}` :
  `Para llevar · ${o.customer_name}`;
export const STATUS_LABEL = { pendiente: "En cola", preparando: "Preparando", listo_para_entrega: "Lista", entregado: "Entregada", cancelado: "Cancelada" };
