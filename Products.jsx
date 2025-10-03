import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function Products(){
  const [list, setList] = useState([]);
  const [form, setForm] = useState({sku:'', name:'', unit_cost:0, unit_price:0, initial_qty:0});
  useEffect(()=>{ fetchList(); },[]);
  function fetchList(){ axios.get('/api/products').then(r=>setList(r.data)).catch(e=>console.error(e)); }
  function save(e){
    e.preventDefault();
    axios.post('/api/products', form).then(()=>{ fetchList(); setForm({sku:'',name:'',unit_cost:0,unit_price:0,initial_qty:0})}).catch(e=>console.error(e));
  }
  return (
    <div>
      <h2 style={{fontWeight:700}}>المنتجات</h2>
      <form onSubmit={save} style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, marginTop:12, marginBottom:12}}>
        <input placeholder="SKU" value={form.sku} onChange={e=>setForm({...form,sku:e.target.value})} />
        <input placeholder="الاسم" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} />
        <input type="number" placeholder="تكلفة الوحدة" value={form.unit_cost} onChange={e=>setForm({...form,unit_cost:parseFloat(e.target.value||0)})} />
        <input type="number" placeholder="سعر البيع" value={form.unit_price} onChange={e=>setForm({...form,unit_price:parseFloat(e.target.value||0)})} />
        <input type="number" placeholder="كمية أولية" value={form.initial_qty} onChange={e=>setForm({...form,initial_qty:parseInt(e.target.value||0)})} />
        <button style={{background:'#059669', color:'#fff', padding:'6px 10px', borderRadius:6}}>حفظ</button>
      </form>

      <table style={{width:'100%', borderCollapse:'collapse'}}>
        <thead>
          <tr style={{textAlign:'left'}}><th>SKU</th><th>الاسم</th><th>تكلفة</th><th>سعر</th><th>كمية أولية</th></tr>
        </thead>
        <tbody>
          {list.map(p=>(
            <tr key={p.id}><td style={{padding:6}}>{p.sku}</td><td style={{padding:6}}>{p.name}</td><td style={{padding:6}}>{p.unit_cost}</td><td style={{padding:6}}>{p.unit_price}</td><td style={{padding:6}}>{p.initial_qty}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
