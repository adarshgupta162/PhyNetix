import {writeFileSync,mkdirSync,readFileSync} from 'node:fs';
function generate(){
const subjects=["Physics","Chemistry","Mathematics"], families=[[],[],[]];
const f=(s,chapter,topic,fn,img="")=>families[s].push({chapter,topic,fn,img});
const q=(text,answer,solution,wrong)=>({text,answer,solution,wrong});
const pick=(n,m)=>n%m;
f(0,"Kinematics","Equations of Motion",n=>{let u=n+2,a=2+n%6,t=4;return q(`A particle has initial velocity ${u} m/s and constant acceleration ${a} m/s² along its motion. What is its displacement in ${t} s, in metres?`,4*u+8*a,`s = ut + at²/2 = 4×${u} + 8×${a} = ${4*u+8*a} m.`,[4*u+16*a,4*u,8*a])});
f(0,"Laws of Motion","Friction",n=>{let m=2+n,f=m*(3+n%8);return q(`A ${m} kg block slides on a horizontal surface with kinetic friction coefficient 0.2. A horizontal force ${f} N acts along its motion. Take g = 10 m/s². Find its acceleration (m/s²).`,f/m-2,`Friction = 0.2mg = ${2*m} N. Newton's second law gives a = (${f} − ${2*m})/${m} = ${f/m-2} m/s².`,[f/m,f/m+2,2])});
f(0,"Work, Energy and Power","Conservation of Energy",n=>{let m=2+n%5,h=n+3;return q(`A ${m} kg object is released from rest at height ${h} m. Neglect drag and use g = 10 m/s². Find kinetic energy immediately before ground impact (J).`,10*m*h,`Conservation of mechanical energy gives K = mgh = ${m}×10×${h} = ${10*m*h} J.`,[5*m*h,20*m*h,10*h])});
f(0,"Rotational Motion","Torque",n=>{let l=n+2,F=2*(n%7+2);return q(`A ${F} N force acts at the end of a ${l} m lever at 30° to the lever. Find torque magnitude (N m).`,F*l/2,`Torque = rF sin 30° = ${l}×${F}/2 = ${F*l/2} N m.`,[F*l,F*l*2,F*l/4])});
f(0,"Gravitation","Gravitational Field and Potential",n=>{let g=8*(n+2),r=2;return q(`A spherical planet has surface gravity ${g} m/s² and radius R. What is gravity at altitude R above its surface, in m/s²?`,g/4,`Distance from the centre is 2R. By inverse-square law, g' = g/4 = ${g/4}.`,[g/2,g/8,g])});
f(0,"Current Electricity","Resistance and Resistivity",n=>{let r1=n+2,r2=n+5,I=2+n%4;return q(`In the diagram, R₁ = ${r1} Ω and R₂ = ${r2} Ω. An ideal source drives ${I} A around the series circuit. Find its emf (V).`,I*(r1+r2),`Series resistance = ${r1}+${r2} = ${r1+r2} Ω. V = IR = ${I*(r1+r2)} V.`,[I*r1,I*r2,r1+r2])},"/question-images/launch-series.svg");
f(0,"Electrostatics","Capacitance",n=>{let c=n+2,v=2*(n%6+2);return q(`An isolated capacitor of capacitance ${c} μF is charged to ${v} V. Find its stored energy in μJ.`,c*v*v/2,`U = CV²/2 = ${c}×${v}²/2 = ${c*v*v/2} μJ.`,[c*v,c*v*v,c*v*v/4])});
f(0,"Oscillations and Waves","Wave Motion",n=>{let v=12*(n+2),l=3*(n%4+1);return q(`A sinusoidal wave travels at ${v} m/s with wavelength ${l} m. Find frequency in Hz.`,v/l,`v = fλ, so f = ${v}/${l} = ${v/l} Hz.`,[v*l,v/3,l])});
f(0,"Thermodynamics","First Law of Thermodynamics",n=>{let Q=50+10*n,W=10+5*(n%7);return q(`A gas absorbs ${Q} J of heat and does ${W} J of work on its surroundings. Find the increase in internal energy (J).`,Q-W,`First law, with work done by the gas positive: ΔU = Q − W = ${Q} − ${W} = ${Q-W} J.`,[Q+W,Q,W])});
f(0,"Optics","Lenses",n=>{let d=2*(n+2);return q(`A thin converging lens has focal length ${d} cm. An object is placed at twice its focal length. Find the magnitude of image distance (cm).`,2*d,`1/f = 1/v − 1/u with u = −2f; hence v = 2f = ${2*d} cm.`,[d,4*d,3*d])});
f(0,"Magnetic Effects of Current and Magnetism","Magnetic Force on Current",n=>{let b=n%4+1,I=n+2,l=2*(n%5+1);return q(`A straight wire of length ${l} m carrying ${I} A is perpendicular to a uniform ${b} T magnetic field. Find the magnetic force magnitude (N).`,b*I*l,`F = BIL sin 90° = ${b}×${I}×${l} = ${b*I*l} N.`,[b*I,I*l,b*l])});
f(0,"Electromagnetic Induction and AC","Faraday's Law",n=>{let N=10*(n+1),d=2*(n%4+1);return q(`The magnetic flux through each turn of a ${N}-turn coil changes uniformly by ${d} mWb in 0.02 s. Find induced emf magnitude (V).`,N*d/20,`|ε| = N|ΔΦ|/Δt = ${N}×${d}×10⁻³/0.02 = ${N*d/20} V.`,[N*d/10,N*d/40,d/20])});
f(0,"Properties of Solids and Liquids","Bernoulli's Theorem",n=>{let h=n+1;return q(`A tank contains water of density 1000 kg/m³. Find gauge pressure in kPa at a point ${h} m below its free surface. Take g = 10 m/s².`,10*h,`Gauge pressure = ρgh = ${10000*h} Pa = ${10*h} kPa.`,[h,100*h,5*h])});
f(0,"Dual Nature of Matter and Radiation","Photoelectric Effect",n=>{let w=2+n%5,e=w+n+1;return q(`A metal has work function ${w} eV and is illuminated by photons of energy ${e} eV. Find maximum photoelectron kinetic energy in eV.`,e-w,`Einstein's equation Kmax = E − φ = ${e} − ${w} = ${e-w} eV.`,[e+w,e,w])});
f(0,"Atoms and Nuclei","Radioactivity",n=>{let k=1+n%4,t=2+n,initial=(n+2)*2**k;return q(`A radioactive sample initially contains ${initial} identical unstable nuclei. Its half-life is ${t} minutes. What is the expected number remaining after ${k*t} minutes?`,n+2,`After ${k} half-lives N = N₀/2^${k} = ${initial}/${2**k} = ${n+2}.`,[initial/2,initial,initial/2**(k+1)])});
f(1,"Some Basic Concepts in Chemistry","Stoichiometry",n=>{let m=18*(n+1);return q(`How many moles are present in ${m} g of pure water? Use molar mass 18 g/mol.`,n+1,`Amount = mass/molar mass = ${m}/18 = ${n+1} mol.`,[m,2*(n+1),(n+1)/2])});
f(1,"Some Basic Concepts in Chemistry","Limiting Reagent",n=>{let h=2*(n+2),o=n+3;return q(`In 2H₂ + O₂ → 2H₂O, ${h} mol H₂ and ${o} mol O₂ react to completion. Find moles of H₂O formed.`,h,`Hydrogen requires ${h/2} mol O₂; ${o} is available, so H₂ limits. The H₂:H₂O mole ratio is 1:1.`,[o,2*o,h/2])});
f(1,"Solutions","Concentration Terms",n=>{let m=n+1,V=2;return q(`A solution contains ${2*m} mol of solute in a final volume of ${V} L. Find molarity in mol/L.`,m,`M = n/V = ${2*m}/2 = ${m} mol/L.`,[2*m,m/2,4*m])});
f(1,"Solutions","Colligative Properties",n=>{let m=n+1;return q(`A nonvolatile nonelectrolyte has molality ${m} mol/kg in an idealized solvent with Kf = 2 K kg/mol. Find freezing-point depression (K).`,2*m,`ΔTf = iKfm = 1×2×${m} = ${2*m} K.`,[m,4*m,m/2])});
f(1,"Chemical Thermodynamics","Hess's Law",n=>{let a=10*(n+1),b=5*(n+3);return q(`For A → B, ΔH = −${a} kJ/mol; for B → C, ΔH = +${b} kJ/mol. Calculate ΔH for A → C (kJ/mol).`,b-a,`Add the two equations and cancel B. ΔH = −${a} + ${b} = ${b-a} kJ/mol.`,[a+b,a-b,-a-b])});
f(1,"Equilibrium","pH and pOH",n=>{let p=1+n%6;return q(`An aqueous solution at 25°C has [OH⁻] = 10^−${p} mol/L. Find pH. Assume ideal dilute behaviour.`,14-p,`pOH = −log[OH⁻] = ${p}; pH + pOH = 14, so pH = ${14-p}.`,[p,14+p,7])});
f(1,"Redox Reactions and Electrochemistry","Electrochemical Cells",n=>{let a=n%5+1,b=n+3;return q(`An ideal galvanic cell has standard cathode reduction potential +${b} V and anode reduction potential −${a} V. Find standard cell emf (V).`,a+b,`E°cell = E°cathode − E°anode = ${b} − (−${a}) = ${a+b} V.`,[b-a,b,a])},"/question-images/launch-cell.svg");
f(1,"Redox Reactions and Electrochemistry","Electrolysis",n=>{let m=n+1;return q(`A current passes through molten NaCl, transferring ${m} faradays of charge. At 100% current efficiency, how many moles of sodium form at the cathode?`,m,`Na⁺ + e⁻ → Na requires one mole of electrons per mole Na. ${m} F transfers ${m} mol electrons.`,[2*m,m/2,3*m])});
f(1,"Chemical Kinetics","Half-Life",n=>{let k=1+n%4,t=n+3,c=(n+1)*2**k;return q(`For a first-order reaction, the half-life is ${t} min and initial concentration is ${c} mmol/L. Find concentration after ${k*t} min in mmol/L.`,n+1,`There are ${k} half-lives, so concentration = ${c}/2^${k} = ${n+1} mmol/L.`,[c/2,c,c/2**(k+1)])});
f(1,"Atomic Structure","Bohr's Model",n=>{let Z=n%8+1;return q(`For a hydrogen-like ion of nuclear charge +${Z}e, the Bohr ground-state energy is −13.6 Z² eV. Find the ratio of its ground-state binding energy to that of hydrogen.`,Z*Z,`Binding-energy magnitude scales with Z². Ratio = ${Z}² = ${Z*Z}.`,[Z,2*Z,4*Z*Z])});
f(1,"Atomic Structure","Electronic Configuration",n=>{let shell=1+n%6;return q(`For principal quantum number n = ${shell}, find the maximum number of electrons in the shell.`,2*shell*shell,`There are n² orbitals, each holding two electrons: 2n² = ${2*shell*shell}.`,[shell*shell,2*shell,shell*shell+2])});
f(1,"Chemical Bonding and Molecular Structure","Bond Parameters",n=>{let b=n+2,a=n%4+1;return q(`In a hypothetical molecular orbital configuration, ${2*b} electrons occupy bonding MOs and ${2*a} occupy antibonding MOs. Find the formal bond order.`,b-a,`Bond order = (N_b − N_a)/2 = (${2*b} − ${2*a})/2 = ${b-a}.`,[b+a,2*(b-a),a-b])});
f(1,"Hydrocarbons","Alkanes",n=>{let c=n+2;return q(`An acyclic saturated hydrocarbon has ${c} carbon atoms. How many hydrogen atoms does a molecule contain?`,2*c+2,`For an acyclic alkane CₙH₂ₙ₊₂, H = 2×${c}+2 = ${2*c+2}.`,[2*c,2*c-2,c+2])});
f(1,"Basic Principles of Organic Chemistry","Isomerism",n=>{let c=n+4,h=2*c-2*(n%4+1)+2;return q(`A hydrocarbon has molecular formula C${c}H${h}. Calculate its degree of unsaturation (rings plus π-bond equivalents).`,(2*c+2-h)/2,`DBE = (2C+2−H)/2 = (2×${c}+2−${h})/2 = ${(2*c+2-h)/2}.`,[2*c+2-h,h/2,c])});
f(1,"Equilibrium","Chemical Equilibrium",n=>{let a=n+2,b=2*n+5;return q(`For A ⇌ B at a fixed temperature, equilibrium concentrations are [A] = ${a} mmol/L and [B] = ${a*b} mmol/L. Calculate Kc for the written reaction.`,b,`Kc = [B]/[A] = ${a*b}/${a} = ${b}; concentration units cancel.`,[a*b,a,1/b])});
f(2,"Quadratic Equations","Roots and Coefficients",n=>{let a=n+1,b=n%7+3;return q(`The roots of x² − ${a+b}x + ${a*b} = 0 are α and β. Find α² + β².`,a*a+b*b,`α+β = ${a+b}, αβ = ${a*b}. α²+β² = (α+β)² − 2αβ = ${a*a+b*b}.`,[(a+b)**2,a*b,(a-b)**2])});
f(2,"Matrices and Determinants","Determinants",n=>{let a=n+3,b=n%5+1,c=n%3+1,d=4;return q(`Find the determinant of the 2×2 matrix with first row (${a}, ${b}) and second row (${c}, ${d}).`,a*d-b*c,`For a 2×2 matrix, det = ad − bc = ${a}×${d} − ${b}×${c} = ${a*d-b*c}.`,[a*d+b*c,a*d,b*c])});
f(2,"Sequence and Series","Arithmetic Progression",n=>{let a=n+1,d=1+n%6,k=2*(n%6+3);return q(`Find the sum of the first ${k} terms of the arithmetic progression with first term ${a} and common difference ${d}.`,k*(2*a+(k-1)*d)/2,`Sₙ = n[2a+(n−1)d]/2 = ${k}×[${2*a}+${k-1}×${d}]/2 = ${k*(2*a+(k-1)*d)/2}.`,[k*(a+d),(k-1)*d+a,k*(2*a+k*d)/2])});
f(2,"Sequence and Series","Geometric Progression",n=>{let a=n+1,r=n%3+2,k=4;return q(`Find the sum of the first four terms of a geometric progression whose first term is ${a} and common ratio is ${r}.`,a*(r**k-1)/(r-1),`S₄ = a(r⁴−1)/(r−1) = ${a}×(${r}⁴−1)/(${r}−1) = ${a*(r**k-1)/(r-1)}.`,[a*r**3,a*r**4,a*(r**3-1)/(r-1)])});
f(2,"Permutations and Combinations","Combinations",n=>{let k=n+5;return q(`A committee of two distinct members is selected from ${k} people. How many different committees are possible?`,k*(k-1)/2,`Order is irrelevant: C(${k},2) = ${k}×${k-1}/2 = ${k*(k-1)/2}.`,[k*(k-1),k*k,k+2])});
f(2,"Binomial Theorem","General Term",n=>{let a=n+2,b=n%5+1;return q(`Find the coefficient of x² in (${a} + ${b}x)³.`,3*a*b*b,`The x² term is C(3,2)×${a}×(${b}x)², hence coefficient ${3*a*b*b}.`,[3*a*a*b,a*b*b,3*b*b])});
f(2,"Limits, Continuity and Differentiability","Derivatives",n=>{let a=n+1,b=n%5+2,x=2;return q(`If f(x) = ${a}x³ + ${b}x², find f′(2).`,12*a+4*b,`f′(x)=3×${a}x²+2×${b}x. Substitute x=2 to get ${12*a+4*b}.`,[6*a+2*b,8*a+4*b,12*a])});
f(2,"Applications of Derivatives","Maxima and Minima",n=>{let a=n+1,b=n%7+2;return q(`Find the minimum value of f(x) = x² − ${2*a}x + ${a*a+b} for real x.`,b,`Complete the square: f(x) = (x−${a})²+${b}, so the minimum is ${b} at x=${a}.`,[a,b+a,a*a+b])},"/question-images/launch-parabola.svg");
f(2,"Integral Calculus","Definite Integrals",n=>{let a=n+1,b=n%5+1;return q(`Evaluate the definite integral from 0 to 2 of (${a}x + ${b}) dx.`,2*a+2*b,`Antiderivative = ${a}x²/2+${b}x. Evaluate at 2 and subtract value at 0: ${2*a+2*b}.`,[a+2*b,4*a+2*b,2*a+b])});
f(2,"Differential Equations","First Order Differential Equations",n=>{let a=n+1,b=n%8+1;return q(`Given dy/dx = ${a}x and y(0) = ${b}, find y(2).`,2*a+b,`Integrate: y = ${a}x²/2+C. Initial condition gives C=${b}; y(2)=${2*a+b}.`,[a+b,4*a+b,2*a])});
f(2,"Coordinate Geometry","Straight Lines",n=>{let m=n+1,c=n%7+1;return q(`The straight line y = ${m}x + ${c} passes through points P and Q whose x-coordinates are 1 and 5. Find the positive difference in their y-coordinates.`,4*m,`For a line Δy=mΔx=${m}×(5−1)=${4*m}. The intercept cancels.`,[m,5*m+c,4*m+c])});
f(2,"Three Dimensional Geometry","Distance Formula",n=>{let a=n+1,b=n%7+1;return q(`Points A(${a}, ${b}, 0) and B(${a+3}, ${b+4}, ${12}) are in Cartesian space. Find AB.`,13,`Coordinate differences are 3,4,12. AB=√(9+16+144)=√169=13.`,[5,12,19])});
f(2,"Vector Algebra","Dot Product",n=>{let a=n+1,b=n%5+2;return q(`Vectors u = (${a}, ${b}, 2) and v = (3, −1, 4). Find u·v.`,3*a-b+8,`Multiply corresponding components and add: ${a}×3−${b}+2×4 = ${3*a-b+8}.`,[3*a+b+8,3*a-b,3*a+b])});
f(2,"Statistics and Probability","Mean",n=>{let a=n+1,d=n%5+1;return q(`Find the arithmetic mean of five observations ${a}, ${a+d}, ${a+2*d}, ${a+3*d}, ${a+4*d}.`,a+2*d,`Symmetric arithmetic progression: mean equals middle observation ${a+2*d}.`,[a+d,a+3*d,a+4*d])});
f(2,"Complex Numbers","Modulus",n=>{let k=n+1;return q(`For z = ${3*k} + ${4*k}i, find |z|.`,5*k,`|z| = √((${3*k})²+(${4*k})²) = √(25×${k}²) = ${5*k}.`,[7*k,k,25*k*k])});
const rows=[];const seen=new Set();
for(let s=0;s<3;s++)for(let fi=0;fi<families[s].length;fi++){
 const family=families[s][fi];
 // Some formulas share parameter combinations; preserve unique stems with a varied initial value where needed.
 for(let v=1;v<=24;v++){
  let data=family.fn(v);
  if(seen.has(data.text)){
   // Replace repeated low-cardinality templates by a related original numerical formulation with a distinct parameter.
   if(s===1&&fi===5){const p=v+1;data=q(`At 25°C, a solution has pH ${p/2}. What is the sum of its pH and pOH?`,14,`At 25°C, pH+pOH=14 for aqueous solutions.`,[7,13,15]);}
   else if(s===1&&fi===9){let Z=v+1;data=q(`For a hypothetical one-electron ion with nuclear charge number ${Z}, calculate the ratio of its ground-state binding energy to hydrogen's in the Bohr model.`,Z*Z,`The Bohr binding energy is proportional to Z²: ${Z*Z}.`,[Z,2*Z,4*Z*Z]);}
   else if(s===1&&fi===10){let sh=v+1;data=q(`In the quantum-mechanical shell model, how many electrons can in principle occupy the shell n=${sh}?`,2*sh*sh,`A shell has n² orbitals and each admits two electrons: ${2*sh*sh}.`,[sh*sh,2*sh,sh]);}
   else throw Error("Duplicate: "+data.text);
  }
  if(seen.has(data.text))throw Error("Duplicate fallback: "+data.text);
  seen.add(data.text);
  if(!Number.isFinite(data.answer))throw Error("Non-finite key");
  const integer=v>20;
  const fmt=x=>String(Math.round(x*100000000)/100000000);
  const correct=fmt(data.answer);
  let opts=Array.from(new Set(data.wrong.filter(Number.isFinite).map(fmt).filter(x=>x!==correct)));
  for(let d=1;opts.length<3;d++){let val=fmt(data.answer+d);if(!opts.includes(val)&&val!==correct)opts.push(val);}
  opts=opts.slice(0,3);const slot=(v+fi*3+s)%4;opts.splice(slot,0,correct);
  if(new Set(opts).size!==4)throw Error("Invalid options");
  const id=`PN26-${["P","C","M"][s]}-${String(fi+1).padStart(2,"0")}-${String(v).padStart(2,"0")}`;
  rows.push({id,subject:subjects[s],chapter:family.chapter,topic:family.topic,question_text:data.text,option_1:integer?"":opts[0],option_2:integer?"":opts[1],option_3:integer?"":opts[2],option_4:integer?"":opts[3],correct_answer:integer?correct:"ABCD"[slot],question_type:integer?"integer":"single_correct",marks:4,negative_marks:1,difficulty:"easy",time_seconds:120,solution_text:data.solution,tags:`launch-2026;original;${id}`,question_image_url:family.img});
 }
}
const papers=[];
for(let k=0;k<10;k++){const entries=[];for(let s=0;s<3;s++){const all=rows.filter(x=>x.subject===subjects[s]);const mc=all.filter(x=>x.question_type==="single_correct"),num=all.filter(x=>x.question_type==="integer");const spread=(arr,step)=>arr.map((_,i)=>arr[(i*step)%arr.length]);entries.push(...spread(mc,17).slice(k*20,k*20+20),...spread(num,17).slice(k*5,k*5+5));}
papers.push({id:`PN26-MOCK-${String(k+1).padStart(2,"0")}`,name:`PhyNetix PCM Foundation Mock ${String(k+1).padStart(2,"0")}`,duration_minutes:180,marks:300,exam_type:"jee_mains",difficulty:"foundation",status:"draft",question_ids:entries.map(x=>x.id)});}
if(rows.length!==1080||seen.size!==1080||papers.length!==10||new Set(papers.flatMap(p=>p.question_ids)).size!==750||papers.some(p=>p.question_ids.length!==75))throw Error("Validation failed");
return {rows,papers};
}
const {rows,papers}=generate();
const standard=JSON.parse(readFileSync('content/launch/standard-problems.json','utf8'));
if(standard.length!==60)throw Error('Expected 60 standard problems');
const subjects=['Physics','Chemistry','Mathematics'];
for(let k=0;k<10;k++)for(let si=0;si<3;si++){
 const items=standard.filter(q=>q.subject===subjects[si]);
 if(items.length!==20)throw Error('Invalid standard subject count');
 papers[k].question_ids[si*25]=items[k].id;
 papers[k].question_ids[si*25+20]=items[10+k].id;
}
rows.push(...standard);
if(new Set(rows.map(q=>q.id)).size!==1140||new Set(rows.map(q=>q.question_text)).size!==1140||new Set(papers.flatMap(p=>p.question_ids)).size!==750)throw Error('Merged content validation failed');
const columns=["subject","chapter","topic","question_text","option_1","option_2","option_3","option_4","correct_answer","question_type","marks","negative_marks","difficulty","time_seconds","solution_text","tags","question_image_url"];
const esc=v=>'"'+String(v??"").replaceAll('"','""')+'"';
mkdirSync('content/launch',{recursive:true});
for(const s of ['Physics','Chemistry','Mathematics'])writeFileSync('content/launch/'+s.toLowerCase()+'.csv',[columns.join(','),...rows.filter(x=>x.subject===s).map(x=>columns.map(c=>esc(x[c])).join(','))].join('\n')+'\n');
writeFileSync('content/launch/mock-papers.json',JSON.stringify(papers,null,2)+'\n');
console.log(rows.length+' questions; '+papers.length+' papers; 750 distinct test questions');
