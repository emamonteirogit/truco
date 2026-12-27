const codigo = new URLSearchParams(location.search).get("sala");
let cargado = false;
const boton = document.createElement("a");
boton.textContent = "Compartir sala por WhatsApp";
boton.target = "_blank";
boton.style.cssText = "position:fixed;left:16px;right:16px;bottom:16px;z-index:999;background:#128c4a;color:#fff;text-align:center;padding:14px;border-radius:14px;font:800 16px system-ui;display:none";
document.body.append(boton);

function revisar() {
  const campo = document.querySelector('input[placeholder="ABCDEF"]');
  if (codigo && campo && !cargado) {
    cargado = true;
    const poner = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    poner.call(campo, codigo.toUpperCase());
    campo.dispatchEvent(new Event("input", { bubbles: true }));
  }
  const titulo = [...document.querySelectorAll("#root h1")].map(h => h.textContent.match(/^Sala ([A-Z]{6})$/)).find(Boolean);
  boton.style.display = titulo ? "block" : "none";
  if (titulo) {
    const link = `${location.origin}/?sala=${titulo[1]}`;
    boton.href = "https://wa.me/?text=" + encodeURIComponent(`¡Vení a jugar al truco! Sala ${titulo[1]}: ${link}`);
  }
}
new MutationObserver(revisar).observe(document.getElementById("root"), { childList: true, subtree: true, characterData: true });
revisar();
