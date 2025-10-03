import React, { useState } from 'react';
import axios from 'axios';

export default function Journal(){
  const [form, setForm] = useState({ref:'', description:'', debit_account:'', debit_amount:0, credit_account:'', credit_amount:0, product_id:'', qty:0, unit_price:0});
  function save(e){
    e.preventDefault();
    axios.post('/api/journal', {...form, date: new Date().toISOString()}).then(()=>{ alert('تم حفظ القيد'); setForm({ref:'', description:'', debit_account:'', debit_amount:0, credit_account:'', credit_amount:0, product_id:'', qty:0, unit_price:0})}).catch(e=>console.error(e));
  }
  return (
    <div>
      <h2 style={{fontWeight:700}}>قيود اليومية</h2>
      <form onSubmit={save} style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, marginTop:12}}>
        <input placeholder="المرجع" value={form.ref} onChange={e=>setForm({...form,ref:e.target.value})} />
        <input placeholder="الوصف" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} />
        <input placeholder="حساب مدين (رمز)" value={form.debit_account} onChange={e=>setForm({...form,debit_account:e.target.value})} />
        <input type="number" placeholder="مبلغ مدين" value={form.debit_amount} onChange={e=>setForm({...form,debit_amount:parseFloat(e.target.value||0)})} />
        <input placeholder="حساب دائن (رمز)" value={form.credit_account} onChange={e=>setForm({...form,credit_account:e.target.value})} />
        <input type="number" placeholder="مبلغ دائن" value={form.credit_amount} onChange={e=>setForm({...form,credit_amount:parseFloat(e.target.value||0)})} />
        <input placeholder="منتج (id)" value={form.product_id} onChange={e=>setForm({...form,product_id:e.target.value})} />
        <input type="number" placeholder="كمية" value={form.qty} onChange={e=>setForm({...form,qty:parseInt(e.target.value||0)})} />
        <input type="number" placeholder="سعر وحدة" value={form.unit_price} onChange={e=>setForm({...form,unit_price:parseFloat(e.target.value||0)})} />
        <button style={{background:'#111827', color:'#fff', padding:6, borderRadius:6}}>حفظ قيد</button>
      </form>
    </div>
  );
}
