import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function Inventory(){
  const [list, setList] = useState([]);
  useEffect(()=>{ fetch(); },[]);
  function fetch(){ axios.get('/api/inventory').then(r=>setList(r.data)).catch(e=>console.error(e)); }
  return (
    <div>
      <h2 style={{fontWeight:700}}>تقرير المخزون</h2>
      <table style={{width:'100%', marginTop:12}}>
        <thead><tr><th>SKU</th><th>الاسم</th><th>كمية متاحة</th><th>قيمة المخزون</th></tr></thead>
        <tbody>
          {list.map(i=>(
            <tr key={i.id}><td style={{padding:6}}>{i.sku}</td><td style={{padding:6}}>{i.name}</td><td style={{padding:6}}>{i.qty_onhand}</td><td style={{padding:6}}>{i.stock_value}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
