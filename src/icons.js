const paths={
  sound:'<path d="M3 9h4l5-4v14l-5-4H3zM15.4 8.6q3.3 3.4 0 6.8M18 5.4q6.3 6.6 0 13.2"/>',
  mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5"/>',
  full:'<path d="M8 4H4v4m12-4h4v4m-4 12h4v-4m-12 4H4v-4"/>',
  small:'<path d="M4 8h4V4m8 0v4h4m-4 12v-4h4M8 20v-4H4"/>',
  sun:'<circle cx="12" cy="12" r="4.3"/><path d="M12 2v2.5m0 15V22M2 12h2.5m15 0H22M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
  sunset:'<path d="M3 16h18M6 20h12M7 16a5 5 0 0 1 10 0M12 4v3M4 8l2 2m12 0 2-2M2 13h1m18 0h1"/>',
  moon:'<path d="M12 3c-10 1-11 16 .5 18 4 0 7-2.5 8.5-6-7 2-12-5-9-12Z"/><path d="M18 3v6m-3-3h6"/>',
  rise:'<path d="M3 17h18M6 21h12M7.5 17a4.5 4.5 0 0 1 9 0M12 3v6M9 6l3-3 3 3M3 10l2 2m14 0 2-2"/>',
  album:'<path d="M5 3h13a1 1 0 0 1 1 1v14H6a2 2 0 1 0 0 4h13M4 20V4q0-1 1-1Zm4 0V4M11 8h5m-5 4h3"/>',
  compass:'<circle cx="12" cy="12" r="9"/><path d="m16.4 7.6-2.8 6-6 2.8 2.8-6Z"/><circle cx="12" cy="12" r=".7"/>',
  right:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  left:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  play:'<path d="m7 4 13 8-13 8Z" fill="currentColor"/>',
  close:'<path d="m6 6 12 12m0-12L6 18"/>',
  pause:'<path d="M8 6v12m8-12v12" stroke-width="3.2"/>',
  auto:'<path d="m3 11 18-8-8 18-2-8zM11 13 21 3"/>',
  camera:'<path d="M3 7h4l2-3h6l2 3h4q1 0 1 1v11q0 1-1 1H3q-1 0-1-1V8q0-1 1-1Z"/><circle cx="12" cy="13" r="4"/>',
  mail:'<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="m3 6 9 7 9-7M3 18l6.2-6.6M21 18l-6.2-6.6"/>',
  restart:'<path d="M4 9a8.6 8.6 0 1 1 1.3 9M3 4v6h6"/>',
  home:'<path d="M2 11 12 3l10 8m-17-1v11h5v-7h4v7h5V10"/>',
  download:'<path d="M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  fast:'<path d="m5 11 7-6 7 6M5 18l7-6 7 6"/>',
  roll:'<path d="M6 10a7 7 0 1 1 0 5M6 5v5h5M2 12.5h20"/>',
  lock:'<path d="M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  pen:'<path d="M3 21l5-1L21 7l-4-4L4 16zM14 6l4 4M4 16l4 4"/>',
  plane:'<path fill="currentColor" stroke="none" d="m1 13 8.8-4.5.65-5.2C10.8-.4 13.2-.4 13.55 3.3l.65 5.2L23 13v2.35l-9-1.7-.48 5.07 3.04 2.23V23L12 21.7 7.44 23v-2.05l3.04-2.23-.48-5.07-9 1.7z"/>'
};
export const icon=(i)=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+paths[i]+'</svg>';
export const wings=`<svg class="wings" viewBox="0 0 128 45" fill="currentColor" aria-hidden="true">
<path d="M44 11H2q3 7 14 7h28zm0 10H14q4 6 14 6h16zm0 9H28q4 5 16 5zm40-19h42q-3 7-14 7H84zm0 10h30q-4 6-14 6H84zm0 9h16q-4 5-16 5z"/>
<path d="M44 11h40v25H44z" fill="none" stroke="currentColor" stroke-width="2.7"/><path d="m45 12 19 14 19-14M45 35l14-13m24 13L69 22" stroke="currentColor" fill="none" stroke-width="2.5"/>
</svg>`;
export const flightPath=`<svg viewBox="0 0 455 158" fill="none" class="flightpath" aria-hidden="true">
<path d="M266 37c26-23 75-14 62-2-14 13-32-15 11-19 20-2 43 4 68-1" stroke="currentColor" stroke-dasharray="4.3 4.3" stroke-width="1.35" opacity=".86"/>
<g transform="translate(409 15) rotate(-18)" fill="#ffda7a"><path d="M0-9 38 0 2 13l6-10L32 0 8 0z"/><path d="M9 5v9l5-5Z"/></g>
<path fill="#ffdb75" d="m29 24 1.8 6.2L37 32l-6.2 1.8L29 40l-1.8-6.2L21 32l6.2-1.8zm374 69 2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/></svg>`;
export function change(el,ic,label){
 el.innerHTML=icon(ic);el.title=label;el.setAttribute('aria-label',label)
}
export const button=(id,ic,label,cls='round')=>'<button class="'+cls+'" id="'+id+'" aria-label="'+label+'" title="'+label+'">'+icon(ic)+'</button>';
