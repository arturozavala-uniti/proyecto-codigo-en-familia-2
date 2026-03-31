import { useState, useEffect, useRef } from "react";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from "recharts";

/* ── Paleta ─────────────────────────────────────────────────── */
const C = {
  primary:  "#c04a1a",
  amber:    "#e57c2b",
  green:    "#2e9e6b",
  blue:     "#2563eb",
  purple:   "#7c3aed",
  bg:       "#fdf6ee",
  card:     "#ffffff",
  border:   "#f0e0cc",
  text:     "#2c1a0e",
  muted:    "#9a7b6a",
};
const COLORS = [C.primary, C.amber, C.green, C.blue, C.purple];
const SEMANAS = ["Semana 1", "Semana 2", "Semana 3", "Semana 4"];
const ACTIVIDADES_OPTS = ["Lectura","Juego al aire libre","Tareas del hogar","Deporte","Convivencia familiar","Dibujo / Manualidades"];

const DEFAULT = [
  {id:1,nombre:"Sofía",edad:7,semana:"Semana 1",pantalla:4.5,conflicto:8,actividades:["Juego al aire libre"]},
  {id:2,nombre:"Sofía",edad:7,semana:"Semana 2",pantalla:3.8,conflicto:6,actividades:["Juego al aire libre","Lectura"]},
  {id:3,nombre:"Sofía",edad:7,semana:"Semana 3",pantalla:2.9,conflicto:4,actividades:["Lectura","Tareas del hogar"]},
  {id:4,nombre:"Sofía",edad:7,semana:"Semana 4",pantalla:2.1,conflicto:3,actividades:["Lectura","Deporte","Convivencia familiar"]},
  {id:5,nombre:"Mateo",edad:10,semana:"Semana 1",pantalla:5.2,conflicto:9,actividades:[]},
  {id:6,nombre:"Mateo",edad:10,semana:"Semana 2",pantalla:4.1,conflicto:7,actividades:["Deporte"]},
  {id:7,nombre:"Mateo",edad:10,semana:"Semana 3",pantalla:3.3,conflicto:5,actividades:["Deporte","Convivencia familiar"]},
  {id:8,nombre:"Mateo",edad:10,semana:"Semana 4",pantalla:2.5,conflicto:3,actividades:["Deporte","Convivencia familiar","Tareas del hogar"]},
  {id:9,nombre:"Valentina",edad:6,semana:"Semana 1",pantalla:3.8,conflicto:7,actividades:[]},
  {id:10,nombre:"Valentina",edad:6,semana:"Semana 2",pantalla:3.1,conflicto:5,actividades:["Dibujo / Manualidades"]},
  {id:11,nombre:"Valentina",edad:6,semana:"Semana 3",pantalla:2.4,conflicto:4,actividades:["Dibujo / Manualidades","Lectura"]},
  {id:12,nombre:"Valentina",edad:6,semana:"Semana 4",pantalla:1.8,conflicto:2,actividades:["Dibujo / Manualidades","Lectura","Convivencia familiar"]},
];

/* ── helpers ─────────────────────────────────────────────────── */
const avg = arr => arr.length ? +(arr.reduce((a,b)=>a+b,0)/arr.length).toFixed(1) : 0;
const pct = (a,b) => a>0 ? Math.round(((a-b)/a)*100) : 0;

const Badge = ({val, high=4, low=2.5, unit=""}) => {
  const color = val>high ? "#ffeaea" : val>low ? "#fff3e0" : "#e6f9f0";
  const text  = val>high ? "#c0392b" : val>low ? "#e57c2b" : "#2e7d5e";
  return <span style={{background:color,color:text,padding:"2px 10px",borderRadius:20,fontWeight:"bold",fontSize:12}}>{val}{unit}</span>;
};

/* ── PDF via print ────────────────────────────────────────────── */
function printReport(registros, evolucion, porNinio) {
  const fecha = new Date().toLocaleDateString("es-MX",{year:"numeric",month:"long",day:"numeric"});
  const rows = registros.map(r=>`
    <tr style="border-bottom:1px solid #f0e0cc;${registros.indexOf(r)%2===0?'background:#fff':'background:#fffaf6'}">
      <td style="padding:8px 12px;font-weight:bold">${r.nombre}</td>
      <td style="padding:8px 12px">${r.edad} años</td>
      <td style="padding:8px 12px">${r.semana}</td>
      <td style="padding:8px 12px;color:${r.pantalla>4?"#c0392b":r.pantalla>2.5?"#e57c2b":"#2e7d5e"};font-weight:bold">${r.pantalla} hrs</td>
      <td style="padding:8px 12px">${r.conflicto}/10</td>
      <td style="padding:8px 12px;font-size:11px;color:#888">${r.actividades.join(", ")||"—"}</td>
    </tr>`).join("");
  const progreso = porNinio.map(n=>`
    <div style="display:inline-block;background:#fff;border:1px solid #f0e0cc;border-radius:12px;padding:16px 20px;margin:6px;min-width:160px;text-align:center">
      <div style="font-weight:bold;font-size:15px;color:#2c1a0e">${n.nombre}</div>
      <div style="font-size:12px;color:#888;margin:4px 0">${n.edad} años</div>
      <div style="font-size:13px;margin:6px 0">${n.inicial} hrs → <b style="color:#c04a1a">${n.actual} hrs</b></div>
      <div style="background:${n.mejora>0?"#e6f9f0":"#fff3e0"};color:${n.mejora>0?"#2e7d5e":"#e57c2b"};border-radius:20px;padding:3px 10px;font-size:12px;font-weight:bold">
        ${n.mejora>0?`▼ ${n.mejora}% reducción`:"Sin cambio"}
      </div>
    </div>`).join("");
  const evol = evolucion.map(e=>`
    <tr>
      <td style="padding:8px 12px;font-weight:bold">${e.semana}</td>
      <td style="padding:8px 12px;color:#c04a1a;font-weight:bold">${e.pantalla} hrs</td>
      <td style="padding:8px 12px">${e.conflicto}/10</td>
    </tr>`).join("");

  const win = window.open("","_blank");
  win.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8">
  <title>Reporte – Código en Familia</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:Georgia,serif;background:#fff;color:#2c1a0e;padding:40px;font-size:13px}
    h1{font-size:24px;color:#c04a1a;margin-bottom:4px}
    h2{font-size:16px;color:#c04a1a;border-bottom:2px solid #f0e0cc;padding-bottom:6px;margin:28px 0 12px}
    table{width:100%;border-collapse:collapse}
    thead tr{background:#c04a1a;color:#fff}
    thead th{padding:10px 12px;text-align:left;font-size:12px}
    @media print{body{padding:20px}.no-print{display:none}}
  </style></head><body>
  <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:24px;padding-bottom:16px;border-bottom:3px solid #c04a1a">
    <div>
      <div style="font-size:11px;color:#9a7b6a;letter-spacing:2px;margin-bottom:4px">UNITI AGUASCALIENTES · IAP · PROGRAMACIÓN E INNOVACIÓN DIGITAL</div>
      <h1>📱 Código en Familia</h1>
      <div style="font-size:13px;color:#9a7b6a">Reporte de seguimiento generado el ${fecha}</div>
    </div>
    <div style="text-align:right;font-size:12px;color:#9a7b6a">
      <div>Total registros: <b>${registros.length}</b></div>
      <div>Familias: <b>${porNinio.length}</b></div>
    </div>
  </div>
  <h2>Progreso por niño/a</h2>
  <div>${progreso}</div>
  <h2>Evolución semanal promedio</h2>
  <table><thead><tr><th>Semana</th><th>Pantalla (hrs/día)</th><th>Conflicto</th></tr></thead><tbody>${evol}</tbody></table>
  <h2>Todos los registros</h2>
  <table><thead><tr><th>Nombre</th><th>Edad</th><th>Semana</th><th>Pantalla</th><th>Conflicto</th><th>Actividades</th></tr></thead><tbody>${rows}</tbody></table>
  <div style="margin-top:40px;padding-top:16px;border-top:1px solid #f0e0cc;font-size:11px;color:#bba090;text-align:center">
    Código en Familia · Proyecto IAP · UNITI Aguascalientes · 2026
  </div>
  <script>window.onload=()=>{window.print()}</script>
  </body></html>`);
  win.document.close();
}

/* ══════════════════════════════════════════════════════════════ */
export default function App() {
  const [view, setView]       = useState("dashboard");
  const [registros, setReg]   = useState(DEFAULT);
  const [form, setForm]       = useState({nombre:"",edad:"",semana:"Semana 1",pantalla:"",conflicto:5,actividades:[]});
  const [saved, setSaved]     = useState(false);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro]   = useState("Todos");
  const [ninio, setNinio]     = useState(null);   // para comparativo

  useEffect(()=>{
    (async()=>{
      try{const r=await window.storage.get("registros_cef2");if(r?.value)setReg(JSON.parse(r.value));}catch(_){}
      setLoading(false);
    })();
  },[]);

  async function guardar(){
    if(!form.nombre||!form.edad||!form.pantalla) return;
    const nuevo={...form,id:Date.now(),edad:Number(form.edad),pantalla:Number(form.pantalla)};
    const updated=[...registros,nuevo];
    setReg(updated);
    try{await window.storage.set("registros_cef2",JSON.stringify(updated));}catch(_){}
    setForm({nombre:"",edad:"",semana:"Semana 1",pantalla:"",conflicto:5,actividades:[]});
    setSaved(true); setTimeout(()=>setSaved(false),2500);
  }

  /* ── datos ── */
  const ninos = [...new Set(registros.map(r=>r.nombre))];

  const evolucion = SEMANAS.map(s=>{
    const rs = registros.filter(r=>r.semana===s && (filtro==="Todos"||r.nombre===filtro));
    return {semana:s, pantalla:avg(rs.map(r=>r.pantalla)), conflicto:avg(rs.map(r=>r.conflicto))};
  });

  const porNinio = ninos.map((nombre,idx)=>{
    const rs = registros.filter(r=>r.nombre===nombre);
    return {nombre, edad:rs[0]?.edad||"—", inicial:rs[0]?.pantalla||0, actual:rs[rs.length-1]?.pantalla||0,
            mejora:pct(rs[0]?.pantalla||0, rs[rs.length-1]?.pantalla||0), color:COLORS[idx%COLORS.length]};
  });

  const conteoActividades = ACTIVIDADES_OPTS.map(act=>({
    name:act, value:registros.filter(r=>r.actividades.includes(act)).length
  })).filter(a=>a.value>0);

  const semI = evolucion[0], semF = evolucion[evolucion.length-1];
  const reduccionTotal = pct(semI?.pantalla||0, semF?.pantalla||0);

  /* comparativo radar */
  const ninioSel = ninio || ninos[0] || null;
  const radarData = SEMANAS.map(s=>{
    const r = registros.find(x=>x.nombre===ninioSel && x.semana===s);
    return {semana:s.replace("Semana ","S"), pantalla:r?.pantalla||0, conflicto:r?.conflicto||0, actividades:(r?.actividades||[]).length};
  });

  if(loading) return(
    <div style={{display:"flex",alignItems:"center",justifyContent:"center",height:"100vh",background:C.bg,fontFamily:"Georgia,serif",color:C.primary,fontSize:18}}>
      Cargando datos…
    </div>
  );

  const NAV = [["dashboard","📊 Dashboard"],["comparativo","📈 Comparativo"],["registro","✏️ Registrar"],["tabla","📋 Datos"]];

  return(
    <div style={{fontFamily:"Georgia,serif",background:C.bg,minHeight:"100vh",color:C.text}}>

      {/* ── HEADER ── */}
      <header style={{background:`linear-gradient(135deg,#a83010 0%,${C.primary} 60%,#d45e30 100%)`,padding:"0 32px",display:"flex",alignItems:"center",justifyContent:"space-between",boxShadow:"0 4px 24px rgba(192,74,26,.35)"}}>
        <div style={{padding:"18px 0"}}>
          <div style={{fontSize:10,color:"#fcd3b8",letterSpacing:3,textTransform:"uppercase",marginBottom:3}}>UNITI · Aguascalientes · IAP 2026</div>
          <div style={{fontSize:23,fontWeight:"bold",color:"#fff",letterSpacing:.5}}>📱 Código en Familia</div>
          <div style={{fontSize:11,color:"rgba(255,255,255,.6)",marginTop:2}}>Monitoreo de consumo digital infantil</div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:6}}>
          {NAV.map(([v,label])=>(
            <button key={v} onClick={()=>setView(v)} style={{padding:"8px 16px",borderRadius:10,border:"none",cursor:"pointer",fontFamily:"inherit",fontSize:12,fontWeight:"bold",
              background:view===v?"#fff":"rgba(255,255,255,.15)",color:view===v?C.primary:"#fff",transition:"all .2s",letterSpacing:.3}}>
              {label}
            </button>
          ))}
          <button onClick={()=>printReport(registros,evolucion,porNinio)}
            style={{padding:"8px 16px",borderRadius:10,border:"2px solid rgba(255,255,255,.5)",cursor:"pointer",fontFamily:"inherit",fontSize:12,fontWeight:"bold",
              background:"transparent",color:"#fff",marginLeft:8,transition:"all .2s"}}>
            📄 Exportar PDF
          </button>
        </div>
      </header>

      <div style={{maxWidth:1140,margin:"0 auto",padding:"32px 24px"}}>

        {/* ══ DASHBOARD ══ */}
        {view==="dashboard"&&(<>
          {/* Filtro */}
          <div style={{display:"flex",gap:8,marginBottom:24,alignItems:"center"}}>
            <span style={{fontSize:12,color:C.muted,marginRight:4}}>Filtrar por:</span>
            {["Todos",...ninos].map(n=>(
              <button key={n} onClick={()=>setFiltro(n)} style={{padding:"6px 14px",borderRadius:20,border:`1.5px solid ${filtro===n?C.primary:C.border}`,
                background:filtro===n?C.primary:"#fff",color:filtro===n?"#fff":C.muted,fontSize:12,cursor:"pointer",fontFamily:"inherit",transition:"all .2s"}}>
                {n}
              </button>
            ))}
          </div>

          {/* KPIs */}
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16,marginBottom:28}}>
            {[
              {label:"Familias participantes",value:ninos.length,icon:"👨‍👩‍👧",color:C.primary},
              {label:"Registros totales",value:registros.length,icon:"📝",color:C.amber},
              {label:"Hrs promedio (Semana 4)",value:semF?.pantalla+" hrs",icon:"📱",color:C.blue},
              {label:"Reducción de pantalla",value:reduccionTotal+"%",icon:"📉",color:C.green},
            ].map((k,i)=>(
              <div key={i} style={{background:C.card,borderRadius:18,padding:"22px 24px",boxShadow:"0 2px 16px rgba(0,0,0,.07)",borderTop:`4px solid ${k.color}`,transition:"transform .2s"}}>
                <div style={{fontSize:30,marginBottom:6}}>{k.icon}</div>
                <div style={{fontSize:30,fontWeight:"bold",color:k.color}}>{k.value}</div>
                <div style={{fontSize:12,color:C.muted,marginTop:4}}>{k.label}</div>
              </div>
            ))}
          </div>

          {/* Gráficas fila 1 */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20,marginBottom:20}}>
            <div style={{background:C.card,borderRadius:18,padding:26,boxShadow:"0 2px 16px rgba(0,0,0,.07)"}}>
              <h3 style={{margin:"0 0 2px",fontSize:15,color:C.primary}}>📉 Evolución del Tiempo de Pantalla</h3>
              <p style={{margin:"0 0 14px",fontSize:11,color:C.muted}}>Promedio diario en horas por semana</p>
              <ResponsiveContainer width="100%" height={210}>
                <LineChart data={evolucion}>
                  <defs><linearGradient id="lg1" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.primary} stopOpacity={.15}/><stop offset="95%" stopColor={C.primary} stopOpacity={0}/></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0e0cc"/>
                  <XAxis dataKey="semana" tick={{fontSize:11}}/><YAxis tick={{fontSize:11}} unit="h" domain={[0,6]}/>
                  <Tooltip formatter={v=>[v+" hrs","Pantalla"]}/>
                  <Line type="monotone" dataKey="pantalla" stroke={C.primary} strokeWidth={3} dot={{fill:C.primary,r:5}} activeDot={{r:7}}/>
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div style={{background:C.card,borderRadius:18,padding:26,boxShadow:"0 2px 16px rgba(0,0,0,.07)"}}>
              <h3 style={{margin:"0 0 2px",fontSize:15,color:C.blue}}>😤 Nivel de Conflicto Familiar</h3>
              <p style={{margin:"0 0 14px",fontSize:11,color:C.muted}}>Escala 1–10 por semana</p>
              <ResponsiveContainer width="100%" height={210}>
                <BarChart data={evolucion}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0e0cc"/>
                  <XAxis dataKey="semana" tick={{fontSize:11}}/><YAxis tick={{fontSize:11}} domain={[0,10]}/>
                  <Tooltip formatter={v=>[v,"Conflicto"]}/>
                  <Bar dataKey="conflicto" radius={[8,8,0,0]}>
                    {evolucion.map((_,i)=><Cell key={i} fill={i<2?"#93c5fd":i<3?C.blue:"#1d4ed8"}/>)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Gráficas fila 2 */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20}}>
            <div style={{background:C.card,borderRadius:18,padding:26,boxShadow:"0 2px 16px rgba(0,0,0,.07)"}}>
              <h3 style={{margin:"0 0 2px",fontSize:15,color:C.amber}}>👧👦 Pantalla inicial vs. actual por niño/a</h3>
              <p style={{margin:"0 0 14px",fontSize:11,color:C.muted}}>Semana 1 vs. última semana registrada</p>
              <ResponsiveContainer width="100%" height={210}>
                <BarChart data={porNinio} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0e0cc"/>
                  <XAxis type="number" tick={{fontSize:11}} unit="h"/><YAxis dataKey="nombre" type="category" tick={{fontSize:12}} width={70}/>
                  <Tooltip formatter={v=>[v+" hrs"]}/><Legend/>
                  <Bar dataKey="inicial" name="Semana 1" fill="#fcd3b8" radius={[0,6,6,0]}/>
                  <Bar dataKey="actual"  name="Última semana" fill={C.primary} radius={[0,6,6,0]}/>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div style={{background:C.card,borderRadius:18,padding:26,boxShadow:"0 2px 16px rgba(0,0,0,.07)"}}>
              <h3 style={{margin:"0 0 2px",fontSize:15,color:C.green}}>🏃 Actividades Sin Pantalla</h3>
              <p style={{margin:"0 0 14px",fontSize:11,color:C.muted}}>Frecuencia acumulada durante el programa</p>
              <ResponsiveContainer width="100%" height={210}>
                <PieChart>
                  <Pie data={conteoActividades} cx="50%" cy="50%" innerRadius={50} outerRadius={85} dataKey="value" paddingAngle={3}
                    label={({percent})=>`${(percent*100).toFixed(0)}%`} labelLine={false}>
                    {conteoActividades.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
                  </Pie>
                  <Tooltip formatter={(v,n)=>[v+" registros",n]}/><Legend iconType="circle" iconSize={10}/>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Tarjetas de progreso */}
          <div style={{marginTop:24}}>
            <h3 style={{fontSize:15,marginBottom:12}}>🏅 Progreso individual</h3>
            <div style={{display:"flex",gap:14,flexWrap:"wrap"}}>
              {porNinio.map((n,i)=>(
                <div key={i} style={{background:C.card,borderRadius:16,padding:"18px 22px",boxShadow:"0 2px 12px rgba(0,0,0,.06)",flex:1,minWidth:170,borderLeft:`4px solid ${n.color}`}}>
                  <div style={{fontWeight:"bold",fontSize:16,marginBottom:2}}>{n.nombre}</div>
                  <div style={{fontSize:12,color:C.muted,marginBottom:8}}>{n.edad} años</div>
                  <div style={{fontSize:13}}>{n.inicial} hrs <span style={{color:C.muted}}>→</span> <b style={{color:n.mejora>0?C.green:C.amber}}>{n.actual} hrs/día</b></div>
                  <div style={{marginTop:8,display:"inline-block",background:n.mejora>0?"#e6f9f0":"#fff3e0",color:n.mejora>0?C.green:C.amber,borderRadius:20,padding:"3px 10px",fontSize:11,fontWeight:"bold"}}>
                    {n.mejora>0?`▼ ${n.mejora}% reducción`:"Sin cambio aún"}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>)}

        {/* ══ COMPARATIVO ANTES / DESPUÉS ══ */}
        {view==="comparativo"&&(<>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24}}>
            <div>
              <h2 style={{margin:"0 0 4px",color:C.primary,fontSize:22}}>📈 Comparativo Antes / Después</h2>
              <p style={{margin:0,fontSize:13,color:C.muted}}>Análisis detallado del impacto de la intervención por participante</p>
            </div>
            <div style={{display:"flex",gap:8,alignItems:"center"}}>
              <span style={{fontSize:12,color:C.muted}}>Participante:</span>
              <select value={ninioSel||""} onChange={e=>setNinio(e.target.value)}
                style={{padding:"8px 14px",borderRadius:10,border:`1.5px solid ${C.border}`,fontSize:13,fontFamily:"inherit",background:C.bg}}>
                {ninos.map(n=><option key={n}>{n}</option>)}
              </select>
            </div>
          </div>

          {ninioSel&&(()=>{
            const regs = registros.filter(r=>r.nombre===ninioSel);
            const primera = regs[0], ultima = regs[regs.length-1];
            if(!primera||!ultima) return <p>No hay datos suficientes.</p>;
            const dp = pct(primera.pantalla, ultima.pantalla);
            const dc = pct(primera.conflicto, ultima.conflicto);
            const da = ultima.actividades.length - primera.actividades.length;

            return(<>
              {/* Tarjetas grandes antes/después */}
              <div style={{display:"grid",gridTemplateColumns:"1fr auto 1fr",gap:16,marginBottom:24,alignItems:"stretch"}}>
                {/* ANTES */}
                <div style={{background:"#fff5f5",border:`2px solid #fca5a5`,borderRadius:20,padding:28}}>
                  <div style={{fontSize:12,color:"#ef4444",fontWeight:"bold",letterSpacing:2,marginBottom:12}}>⛔ ANTES — {primera.semana}</div>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
                    {[{l:"Pantalla/día",v:primera.pantalla+" hrs"},{l:"Conflicto",v:primera.conflicto+"/10"},{l:"Actividades",v:primera.actividades.length||"0"}].map((x,i)=>(
                      <div key={i} style={{background:"rgba(255,255,255,.7)",borderRadius:12,padding:"12px 16px"}}>
                        <div style={{fontSize:11,color:"#888",marginBottom:4}}>{x.l}</div>
                        <div style={{fontSize:22,fontWeight:"bold",color:"#c0392b"}}>{x.v}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{marginTop:12,fontSize:12,color:"#888"}}>Actividades: {primera.actividades.join(", ")||"Ninguna"}</div>
                </div>

                {/* Flecha */}
                <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:8}}>
                  <div style={{fontSize:32}}>→</div>
                  <div style={{background:C.primary,color:"#fff",borderRadius:12,padding:"8px 14px",fontSize:11,fontWeight:"bold",textAlign:"center",lineHeight:1.4}}>
                    {regs.length} semanas<br/>intervención
                  </div>
                </div>

                {/* DESPUÉS */}
                <div style={{background:"#f0fdf4",border:`2px solid #86efac`,borderRadius:20,padding:28}}>
                  <div style={{fontSize:12,color:"#16a34a",fontWeight:"bold",letterSpacing:2,marginBottom:12}}>✅ DESPUÉS — {ultima.semana}</div>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
                    {[{l:"Pantalla/día",v:ultima.pantalla+" hrs"},{l:"Conflicto",v:ultima.conflicto+"/10"},{l:"Actividades",v:ultima.actividades.length}].map((x,i)=>(
                      <div key={i} style={{background:"rgba(255,255,255,.7)",borderRadius:12,padding:"12px 16px"}}>
                        <div style={{fontSize:11,color:"#888",marginBottom:4}}>{x.l}</div>
                        <div style={{fontSize:22,fontWeight:"bold",color:"#16a34a"}}>{x.v}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{marginTop:12,fontSize:12,color:"#888"}}>Actividades: {ultima.actividades.join(", ")||"Ninguna"}</div>
                </div>
              </div>

              {/* Indicadores de cambio */}
              <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16,marginBottom:24}}>
                {[
                  {label:"Reducción de pantalla",value:dp+"%",icon:"📉",ok:dp>0,desc:"menos tiempo frente a pantalla"},
                  {label:"Reducción de conflicto",value:dc+"%",icon:"🕊️",ok:dc>0,desc:"menos conflictos por el celular"},
                  {label:"Actividades sumadas",value:(da>=0?"+":"")+da,icon:"🎯",ok:da>=0,desc:"actividades sin pantalla nuevas"},
                ].map((k,i)=>(
                  <div key={i} style={{background:C.card,borderRadius:18,padding:"22px 24px",boxShadow:"0 2px 16px rgba(0,0,0,.07)",textAlign:"center",borderTop:`4px solid ${k.ok?C.green:"#f87171"}`}}>
                    <div style={{fontSize:36,marginBottom:6}}>{k.icon}</div>
                    <div style={{fontSize:34,fontWeight:"bold",color:k.ok?C.green:"#ef4444"}}>{k.value}</div>
                    <div style={{fontSize:13,fontWeight:"bold",marginTop:4}}>{k.label}</div>
                    <div style={{fontSize:11,color:C.muted,marginTop:2}}>{k.desc}</div>
                  </div>
                ))}
              </div>

              {/* Radar + líneas lado a lado */}
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20}}>
                <div style={{background:C.card,borderRadius:18,padding:26,boxShadow:"0 2px 16px rgba(0,0,0,.07)"}}>
                  <h3 style={{margin:"0 0 14px",fontSize:14,color:C.primary}}>🕸️ Radar de Progreso Semanal</h3>
                  <ResponsiveContainer width="100%" height={240}>
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="#f0e0cc"/><PolarAngleAxis dataKey="semana" tick={{fontSize:11}}/>
                      <PolarRadiusAxis angle={30} domain={[0,10]} tick={{fontSize:10}}/>
                      <Radar name="Pantalla" dataKey="pantalla" stroke={C.primary} fill={C.primary} fillOpacity={.2}/>
                      <Radar name="Conflicto" dataKey="conflicto" stroke={C.blue} fill={C.blue} fillOpacity={.15}/>
                      <Legend iconSize={10}/>
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
                <div style={{background:C.card,borderRadius:18,padding:26,boxShadow:"0 2px 16px rgba(0,0,0,.07)"}}>
                  <h3 style={{margin:"0 0 14px",fontSize:14,color:C.green}}>📊 Actividades semana a semana</h3>
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={radarData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0e0cc"/>
                      <XAxis dataKey="semana" tick={{fontSize:11}}/><YAxis tick={{fontSize:11}} allowDecimals={false}/>
                      <Tooltip formatter={v=>[v+" actividades","Sin pantalla"]}/>
                      <Bar dataKey="actividades" name="Actividades sin pantalla" radius={[8,8,0,0]}>
                        {radarData.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>);
          })()}
        </>)}

        {/* ══ FORMULARIO ══ */}
        {view==="registro"&&(
          <div style={{maxWidth:580,margin:"0 auto"}}>
            <div style={{background:C.card,borderRadius:22,padding:38,boxShadow:"0 6px 30px rgba(0,0,0,.09)"}}>
              <h2 style={{margin:"0 0 4px",color:C.primary,fontSize:22}}>✏️ Registro Semanal</h2>
              <p style={{margin:"0 0 28px",color:C.muted,fontSize:13}}>Captura los datos de seguimiento del participante</p>

              {[{label:"Nombre del niño/a *",key:"nombre",type:"text",placeholder:"Ej. Sofía"},
                {label:"Edad (años) *",key:"edad",type:"number",placeholder:"Ej. 8"},
                {label:"Horas promedio de pantalla al día *",key:"pantalla",type:"number",placeholder:"Ej. 3.5"},
              ].map(({label,key,type,placeholder})=>(
                <div key={key} style={{marginBottom:18}}>
                  <label style={{display:"block",fontSize:13,fontWeight:"bold",marginBottom:6,color:"#555"}}>{label}</label>
                  <input type={type} placeholder={placeholder} value={form[key]}
                    onChange={e=>setForm(f=>({...f,[key]:e.target.value}))}
                    style={{width:"100%",padding:"11px 15px",borderRadius:11,border:`1.5px solid ${C.border}`,fontSize:14,fontFamily:"inherit",outline:"none",boxSizing:"border-box",background:"#fffaf6"}}/>
                </div>
              ))}

              <div style={{marginBottom:18}}>
                <label style={{display:"block",fontSize:13,fontWeight:"bold",marginBottom:6,color:"#555"}}>Semana del registro</label>
                <select value={form.semana} onChange={e=>setForm(f=>({...f,semana:e.target.value}))}
                  style={{width:"100%",padding:"11px 15px",borderRadius:11,border:`1.5px solid ${C.border}`,fontSize:14,fontFamily:"inherit",background:"#fffaf6"}}>
                  {SEMANAS.map(s=><option key={s}>{s}</option>)}
                </select>
              </div>

              <div style={{marginBottom:18}}>
                <label style={{display:"block",fontSize:13,fontWeight:"bold",marginBottom:6,color:"#555"}}>
                  Nivel de conflicto por el celular: <span style={{color:C.primary}}>{form.conflicto}/10</span>
                </label>
                <input type="range" min={1} max={10} value={form.conflicto}
                  onChange={e=>setForm(f=>({...f,conflicto:Number(e.target.value)}))}
                  style={{width:"100%",accentColor:C.primary}}/>
                <div style={{display:"flex",justifyContent:"space-between",fontSize:10,color:"#aaa",marginTop:2}}>
                  <span>Sin conflicto</span><span>Conflicto muy alto</span>
                </div>
              </div>

              <div style={{marginBottom:28}}>
                <label style={{display:"block",fontSize:13,fontWeight:"bold",marginBottom:8,color:"#555"}}>Actividades sin pantalla realizadas esta semana</label>
                <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
                  {ACTIVIDADES_OPTS.map(act=>{
                    const sel=form.actividades.includes(act);
                    return(
                      <button key={act} onClick={()=>setForm(f=>({...f,actividades:sel?f.actividades.filter(a=>a!==act):[...f.actividades,act]}))}
                        style={{padding:"7px 15px",borderRadius:20,border:`1.5px solid ${sel?C.primary:C.border}`,background:sel?C.primary:"#fff",
                          color:sel?"#fff":C.muted,fontSize:12,cursor:"pointer",fontFamily:"inherit",transition:"all .2s"}}>
                        {act}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button onClick={guardar} style={{width:"100%",padding:14,borderRadius:13,border:"none",
                background:saved?C.green:C.primary,color:"#fff",fontSize:15,fontWeight:"bold",cursor:"pointer",fontFamily:"inherit",transition:"background .3s"}}>
                {saved?"✅ ¡Registro guardado!":"Guardar registro"}
              </button>
            </div>
          </div>
        )}

        {/* ══ TABLA ══ */}
        {view==="tabla"&&(<>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
            <h2 style={{margin:0,color:C.primary,fontSize:20}}>📋 Base de datos de registros</h2>
            <div style={{display:"flex",gap:10,alignItems:"center"}}>
              <span style={{background:"#fff3e0",color:C.amber,borderRadius:20,padding:"4px 14px",fontSize:13,fontWeight:"bold"}}>{registros.length} registros</span>
              <button onClick={()=>printReport(registros,evolucion,porNinio)}
                style={{padding:"7px 16px",borderRadius:10,border:`1.5px solid ${C.primary}`,background:"#fff",color:C.primary,fontSize:12,fontWeight:"bold",cursor:"pointer",fontFamily:"inherit"}}>
                📄 Exportar PDF
              </button>
            </div>
          </div>
          <div style={{background:C.card,borderRadius:18,overflow:"hidden",boxShadow:"0 2px 16px rgba(0,0,0,.07)"}}>
            <table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}>
              <thead>
                <tr style={{background:C.primary,color:"#fff"}}>
                  {["Nombre","Edad","Semana","Hrs pantalla/día","Conflicto/10","Actividades sin pantalla"].map(h=>(
                    <th key={h} style={{padding:"12px 16px",textAlign:"left",fontWeight:"bold",fontSize:12}}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {registros.map((r,i)=>(
                  <tr key={r.id} style={{background:i%2===0?"#fff":"#fffaf6",borderBottom:`1px solid ${C.border}`}}>
                    <td style={{padding:"10px 16px",fontWeight:"bold"}}>{r.nombre}</td>
                    <td style={{padding:"10px 16px"}}>{r.edad} años</td>
                    <td style={{padding:"10px 16px"}}>{r.semana}</td>
                    <td style={{padding:"10px 16px"}}><Badge val={r.pantalla} unit=" hrs"/></td>
                    <td style={{padding:"10px 16px"}}>
                      <div style={{display:"flex",alignItems:"center",gap:7}}>
                        <div style={{height:6,width:64,background:"#f0e0cc",borderRadius:3,overflow:"hidden"}}>
                          <div style={{height:"100%",width:`${r.conflicto*10}%`,background:r.conflicto>7?C.primary:r.conflicto>4?C.amber:C.green,borderRadius:3}}/>
                        </div>
                        {r.conflicto}
                      </div>
                    </td>
                    <td style={{padding:"10px 16px",color:C.muted,fontSize:12}}>{r.actividades.length>0?r.actividades.join(", "):<em>Ninguna</em>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>)}
      </div>

      <footer style={{textAlign:"center",padding:"24px",color:"#bba090",fontSize:11,borderTop:`1px solid ${C.border}`,marginTop:40}}>
        Código en Familia · Proyecto IAP · UNITI Aguascalientes · 2026
      </footer>
    </div>
  );
}
