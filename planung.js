'use strict';
(() => {
  const price = document.querySelector('#preise');
  if (!price) return;
  const kind = price.querySelector('select');
  const size = price.querySelector('#umfang');
  const result = price.querySelector('output');
  const ask = price.querySelector('a');
  function show() {
    const label = size.selectedOptions[0].textContent;
    const value = size.value;
    result.textContent = value;
    ask.href = 'https://wa.me/491626806273?text=' + encodeURIComponent('Hallo Julian, ich möchte einen Festpreis anfragen. ' + kind.selectedOptions[0].textContent + ' – ' + label + '. Richtwert auf der Website: ' + value + '.');
  }
  function options() {
    size.replaceChildren(...JSON.parse(kind.value).map(([label, range]) => new Option(label, range)));
    show();
  }
  kind.onchange = options;
  size.onchange = show;
  options();
  price.hidden = false;
  const volume = document.querySelector('#volumen');
  const list = volume.querySelector('ul');
  const total = volume.querySelector('output');
  const entries = [];
  function update() {
    total.textContent = 'Gesamt: ' + (entries.reduce((a,b) => a+b,0)/1e6).toLocaleString('de-DE',{maximumFractionDigits:4}) + ' m³';
  }
  volume.onsubmit = e => {
    e.preventDefault();
    const [l,b,h,n] = Array.from(volume.querySelectorAll('input'), x => x.valueAsNumber);
    const v = l*b*h*n;
    entries.push(v);
    const row = document.createElement('li');
    row.textContent = n+' × '+l+' × '+b+' × '+h+' cm ('+(v/1e6).toLocaleString('de-DE',{maximumFractionDigits:4})+' m³)';
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = 'Entfernen';
    remove.onclick = () => { entries.splice(Array.from(list.children).indexOf(row),1); row.remove(); update(); };
    row.append(remove);
    list.append(row);
    update();
    volume.reset();
    volume.querySelector('input').focus();
  };
  volume.hidden = false;
})();
