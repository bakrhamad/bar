import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function Purchases(){
  const [products, setProducts] = useState([]);
  const [list, setList] = useState([]);
  const [form, setForm] = useState({product_id:'', qty:1, unit_cost:0, ref:''});
  useEffect(()=>{ axios.get('/api/products').then(r=>setProducts(r.data)); fetchList(); },[]);
  function fetchList(){ axios.get('/api/purchases').then(r=>setList(r.data)); }
  function save(e){
    e.preventDefault();
    axios.post('/api/purchases', {...form, date: new Date().toISOString()}).then(()=>{ fetchList(); setForm({product_id:'',qty:1,unit_cost:0,ref:''}); }).catch(e=>console.error(e));
  }
  return (
    <div>
      <h2 style={{fontWeight:700}}>المشتريات</h2>
      <form onSubmit={save} style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:8, marginTop:12}}>
        <select value={form.product_id} onChange={e=>setForm({...form,product_id:parseInt(e.target.value||'')})}>
          <option value="">اختر منتج</option>
          {products.map(p=> <option key={p.id} value={p.id}>{p.sku} - {p.name}</option>)}
        </select>
        <input type="number" value={form.qty} onChange={e=>setForm({...form,qty:parseInt(e.target.value||1)})} />
        <input type="number" value={form.unit_cost} onChange={e=>setForm({...form,unit_cost:parseFloat(e.target.value||0)})} />
        <input placeholder="مرجع" value={form.ref} onChange={e=>setForm({...form,ref:e.target.value})} />
        <button style={{background:'#b45309', color:'#fff', padding:6, borderRadius:6}}>حفظ مشتريات</button>
      </form>

      <table style={{width:'100%', marginTop:12}}>
        <thead><tr><th>تاريخ</th><th>مرجع</th><th>منتج</th><th>كمية</th><th>تكلفة</th></tr></thead>
        <tbody>
          {list.map(s=>(
            <tr key={s.id}><td style={{padding:6}}>{new Date(s.date).toLocaleString()}</td><td style={{padding:6}}>{s.ref}</td><td style={{padding:6}}>{s.sku || s.product_id}</td><td style={{padding:6}}>{s.qty}</td><td style={{padding:6}}>{s.unit_cost}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
