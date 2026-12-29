// Schematic teaching diagrams. The harbor is fictional. The Boston layers
// illustrate types of evidence, not surveyed boundaries or street addresses.
const water='<rect width="640" height="310" fill="url(#mb-sea)"/><rect width="640" height="310" fill="url(#mb-water)"/>';
export const defs=`<defs>
<linearGradient id="mb-sea" x2=".3" y2="1"><stop stop-color="#63c8c6"/><stop offset="1" stop-color="#176a90"/></linearGradient>
<linearGradient id="mb-land" x2=".6" y2="1"><stop stop-color="#c4d98f"/><stop offset="1" stop-color="#f3cd88"/></linearGradient>
<pattern id="mb-water" width="66" height="28" patternUnits="userSpaceOnUse"><path d="M6 11q8 5 16 0t16 0M41 24q9 5 18 0" stroke="#bffffb" stroke-width="2" opacity=".42" fill="none"/></pattern>
<g id="mb-tree" stroke="#3d523a" stroke-width="2"><ellipse cy="4" rx="12" ry="5" fill="#846335" opacity=".32"/><path d="M0 4V-14"/><path d="M-10-5L0-28 10-5Z" fill="#417a55"/><path d="M-7-15L0-30 7-15Z" fill="#80a658"/></g>
<g id="mb-house" stroke="#653a34" stroke-width="2"><path d="M-12 0V-20H12V0Z" fill="#ffedbc"/><path d="M-17-19L0-32 17-19Z" fill="#ca5032"/><path d="M-4 0V-12H4V0" fill="#316477"/></g>
<g id="mb-tower" stroke="#573339" stroke-width="3"><path d="M-14 14L-10-17H10L14 14Z" fill="#ffefc5"/><path d="M-17-16L0-34 17-16Z" fill="#933640"/><path d="M-4 14V3Q0-4 4 3V14Z" fill="#60383d"/></g>
<g id="mb-star"><path d="M0-23 6-8 23-7 10 4 14 21 0 12-14 21-10 4-23-7-6-8Z" fill="#fff3a8" stroke="#6c3d1c" stroke-width="3"/></g>
<g id="mb-boat" stroke="#472630" stroke-width="2.5"><path d="M-28 1H29L13 14H-14Z" fill="#b96338"/><path d="M0 1V-44L-22-6H0" fill="#fff1c2"/><path d="M5-33L21-6H5Z" fill="#eb7947"/></g>
</defs>`;
const copies=(id,points)=>points.map(([x,y])=>'<use href="#mb-'+id+'" x="'+x+'" y="'+y+'"/>').join('');
const land=d=>'<path d="'+d+'" fill="url(#mb-land)" stroke="#f7dc9b" stroke-width="12"/><path d="'+d+'" fill="none" stroke="#8e6336" stroke-width="2"/>';
export const landmarks=[[160,116],[458,92],[352,239]];
export const road=[[71,180],[173,195],[237,143],[322,157],[427,113],[530,141]];
const coast='M-12 -12H652V120Q603 119 581 176T488 206Q430 199 399 271T252 278Q215 244 138 255T-12 265Z';
const current='M-12 -12H652V120Q603 119 581 176T488 206L456 240H428V310H245Q215 244 138 255T-12 265Z';
export function harbor(trace){
  return water+land(current)+copies('tree',[[26,75],[56,67],[83,82],[107,50],[231,66],[254,82],[290,54],[327,82],[29,222],[204,228],[576,77],[542,64]])+
    '<path d="M-5 126Q130 70 204 112T411 84T653 66M346 310Q420 230 411 84" stroke="#f9edc8" stroke-width="13" fill="none"/>'+
    copies('house',[[302,298],[334,295],[376,286],[403,271],[374,198],[344,195],[171,60],[202,65],[502,67],[536,95]])+
    '<g class="mb-vessel">'+copies('boat',[[532,265]])+'</g>'+
    (trace?'':copies('star',[landmarks[0]])+copies('tower',[landmarks[1]])+copies('house',[landmarks[2]]))+
    '<g class="mb-old"><path d="'+coast+'" fill="#ffdf9844" stroke="#70264b" stroke-width="5" stroke-dasharray="10 6"/>'+
    '<polyline points="'+road.join(' ')+'" fill="none" stroke="#fff5ce" stroke-width="13"/><polyline points="'+road.join(' ')+'" fill="none" stroke="#932942" stroke-width="6" stroke-dasharray="9 6"/>'+
    (trace?'':landmarks.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="32" fill="none" stroke="#481740" stroke-width="6"/>'+
      '<circle cx="'+x+'" cy="'+y+'" r="29" fill="none" stroke="#ffcc71" stroke-width="3"/>'+
      (i===0?'<use href="#mb-star" x="'+x+'" y="'+y+'" opacity=".75"/>':'')).join(''))+'</g>';
}
export function boston(){
  const streets='M65 118H416M65 184H416M65 252H416M165 58V310M285 58V310M400 58V310';
  return water+land('M423 -10H650V320H385Q435 212 423-10Z')+
    '<g class="mb-basin">'+copies('tree',[[54,220],[105,112],[232,238],[204,117],[370,89],[353,198]])+
    '<path d="M12 310Q0 99 233 146T432 36V310" fill="#8ba75e" opacity=".65"/></g>'+
    '<g class="mb-fill">'+land('M39 82L431 34V320H24Z')+'</g>'+
    '<path class="mb-roads" d="'+streets+'" stroke="#823445" fill="none" stroke-width="7"/>'+
    '<g class="mb-blocks">'+copies('house',[[330,163],[362,163],[218,232],[249,232],[352,231],[218,162],[354,298]])+'</g>'+
    copies('tree',[[458,148],[494,155],[539,137],[573,152],[472,213],[544,219],[590,214]])+
    '<g fill="#2d2235" font-family="Georgia" font-weight="bold" font-size="24" text-anchor="middle"><rect x="438" y="155" width="186" height="37" rx="6" fill="#fff1ce"/><text x="531" y="181">Public Garden</text><rect x="141" y="23" width="154" height="37" rx="6" fill="#fff1ce"/><text x="218" y="49">Back Bay</text></g>';
}
